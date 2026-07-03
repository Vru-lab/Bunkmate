import uuid
import base64
import io
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional

from database import db, serialize_doc, serialize_list
from auth_utils import get_current_user
import ai_service

router = APIRouter(tags=["ai"])


class LeaseAnalyzeBody(BaseModel):
    text: Optional[str] = None
    pdf_base64: Optional[str] = None
    filename: Optional[str] = "lease.pdf"


class LeaseChatBody(BaseModel):
    message: str


class AssistantChatBody(BaseModel):
    message: str
    listing_id: Optional[str] = None


def _extract_pdf_text(pdf_base64: str) -> str:
    try:
        from pypdf import PdfReader
    except ImportError:
        from PyPDF2 import PdfReader
    raw = base64.b64decode(pdf_base64.split(",")[-1])
    reader = PdfReader(io.BytesIO(raw))
    text = ""
    for page in reader.pages:
        text += (page.extract_text() or "") + "\n"
    return text.strip()


@router.post("/api/lease/analyze")
async def analyze_lease(body: LeaseAnalyzeBody, current_user=Depends(get_current_user)):
    if body.pdf_base64:
        try:
            text = _extract_pdf_text(body.pdf_base64)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Could not read PDF: {str(e)}")
    elif body.text:
        text = body.text
    else:
        raise HTTPException(status_code=400, detail="Provide lease text or a PDF file")

    if not text or len(text.strip()) < 20:
        raise HTTPException(status_code=400, detail="Could not extract readable lease text. Try pasting the text instead.")

    analysis_id = str(uuid.uuid4())
    try:
        analysis = await ai_service.analyze_lease(text, session_id=f"lease-{analysis_id}")
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI lease analysis failed: {str(e)}")

    doc = {
        "id": analysis_id, "user_id": current_user["id"], "filename": body.filename or "Pasted Lease Text",
        "text": text, "analysis": analysis, "chat_history": [],
        "created_at": datetime.now(timezone.utc),
    }
    await db.lease_analyses.insert_one(doc)
    return serialize_doc(doc)


@router.get("/api/lease/history")
async def lease_history(current_user=Depends(get_current_user)):
    docs = await db.lease_analyses.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    for d in docs:
        d.pop("text", None)
    return serialize_list(docs)


@router.get("/api/lease/{analysis_id}")
async def get_lease_analysis(analysis_id: str, current_user=Depends(get_current_user)):
    doc = await db.lease_analyses.find_one({"id": analysis_id, "user_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return serialize_doc(doc)


@router.post("/api/lease/{analysis_id}/chat")
async def lease_chat(analysis_id: str, body: LeaseChatBody, current_user=Depends(get_current_user)):
    doc = await db.lease_analyses.find_one({"id": analysis_id, "user_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Analysis not found")
    history = doc.get("chat_history") or []
    is_first = len(history) == 0
    try:
        reply = await ai_service.lease_chat(f"lease-{analysis_id}", doc["text"], body.message, is_first)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI lease chat failed: {str(e)}")
    history.append({"role": "user", "text": body.message, "created_at": datetime.now(timezone.utc).isoformat()})
    history.append({"role": "assistant", "text": reply, "created_at": datetime.now(timezone.utc).isoformat()})
    await db.lease_analyses.update_one({"id": analysis_id}, {"$set": {"chat_history": history}})
    return {"reply": reply}


@router.post("/api/assistant/chat")
async def assistant_chat(body: AssistantChatBody, current_user=Depends(get_current_user)):
    listing_context = None
    if body.listing_id:
        listing = await db.listings.find_one({"id": body.listing_id})
        if listing:
            listing_context = {
                "title": listing.get("title"), "price": listing.get("price"), "city": listing.get("city"),
                "trust_score": listing.get("trust_score"), "bedrooms": listing.get("bedrooms"),
            }
    session_id = f"assistant-{current_user['id']}"
    await db.assistant_messages.insert_one({
        "id": str(uuid.uuid4()), "user_id": current_user["id"], "role": "user", "text": body.message,
        "created_at": datetime.now(timezone.utc),
    })
    try:
        reply = await ai_service.assistant_chat(session_id, body.message, listing_context)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI Assistant failed: {str(e)}")
    await db.assistant_messages.insert_one({
        "id": str(uuid.uuid4()), "user_id": current_user["id"], "role": "assistant", "text": reply,
        "created_at": datetime.now(timezone.utc),
    })
    return {"reply": reply}


@router.get("/api/assistant/history")
async def assistant_history(current_user=Depends(get_current_user)):
    docs = await db.assistant_messages.find({"user_id": current_user["id"]}).sort("created_at", 1).to_list(200)
    return serialize_list(docs)
