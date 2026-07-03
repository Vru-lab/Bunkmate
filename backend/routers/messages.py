import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional

from database import db, serialize_doc, serialize_list
from auth_utils import get_current_user

router = APIRouter(prefix="/api/messages", tags=["messages"])


class CreateThreadBody(BaseModel):
    recipient_id: str
    listing_id: Optional[str] = None


class SendMessageBody(BaseModel):
    text: str


async def _unread_count_for_thread(thread: dict, user_id: str) -> int:
    last_read = (thread.get("last_read") or {}).get(user_id)
    query = {"thread_id": thread["id"], "sender_id": {"$ne": user_id}}
    if last_read:
        query["created_at"] = {"$gt": last_read}
    return await db.messages.count_documents(query)


@router.get("/threads")
async def list_threads(current_user=Depends(get_current_user)):
    docs = await db.message_threads.find({"participant_ids": current_user["id"]}).sort("last_message_at", -1).to_list(200)
    result = []
    for t in docs:
        other_id = next((p for p in t["participant_ids"] if p != current_user["id"]), None)
        other_info = (t.get("participant_info") or {}).get(other_id, {})
        unread = await _unread_count_for_thread(t, current_user["id"])
        item = serialize_doc(t)
        item["other_user"] = other_info
        item["unread_count"] = unread
        result.append(item)
    return result


@router.get("/unread-count")
async def unread_count(current_user=Depends(get_current_user)):
    docs = await db.message_threads.find({"participant_ids": current_user["id"]}).to_list(200)
    total = 0
    for t in docs:
        total += await _unread_count_for_thread(t, current_user["id"])
    return {"unread_count": total}


@router.post("/threads")
async def create_thread(body: CreateThreadBody, current_user=Depends(get_current_user)):
    if body.recipient_id == current_user["id"]:
        raise HTTPException(status_code=400, detail="Cannot message yourself")
    recipient = await db.users.find_one({"id": body.recipient_id})
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient not found")

    query = {"participant_ids": {"$all": [current_user["id"], body.recipient_id]}}
    if body.listing_id:
        query["listing_id"] = body.listing_id
    existing = await db.message_threads.find_one(query)
    if existing:
        return serialize_doc(existing)

    listing_title = None
    if body.listing_id:
        listing = await db.listings.find_one({"id": body.listing_id})
        listing_title = listing["title"] if listing else None

    thread = {
        "id": str(uuid.uuid4()),
        "participant_ids": [current_user["id"], body.recipient_id],
        "participant_info": {
            current_user["id"]: {"name": current_user["name"], "avatar_url": current_user.get("avatar_url")},
            body.recipient_id: {"name": recipient["name"], "avatar_url": recipient.get("avatar_url")},
        },
        "listing_id": body.listing_id,
        "listing_title": listing_title,
        "created_at": datetime.now(timezone.utc),
        "last_message_at": datetime.now(timezone.utc),
        "last_message_text": "",
        "last_read": {},
    }
    await db.message_threads.insert_one(thread)
    return serialize_doc(thread)


@router.get("/threads/{thread_id}")
async def get_thread_messages(thread_id: str, current_user=Depends(get_current_user)):
    thread = await db.message_threads.find_one({"id": thread_id})
    if not thread or current_user["id"] not in thread["participant_ids"]:
        raise HTTPException(status_code=404, detail="Thread not found")
    msgs = await db.messages.find({"thread_id": thread_id}).sort("created_at", 1).to_list(1000)
    await db.message_threads.update_one(
        {"id": thread_id}, {"$set": {f"last_read.{current_user['id']}": datetime.now(timezone.utc)}}
    )
    return {"thread": serialize_doc(thread), "messages": serialize_list(msgs)}


@router.post("/threads/{thread_id}")
async def send_message(thread_id: str, body: SendMessageBody, current_user=Depends(get_current_user)):
    thread = await db.message_threads.find_one({"id": thread_id})
    if not thread or current_user["id"] not in thread["participant_ids"]:
        raise HTTPException(status_code=404, detail="Thread not found")
    message = {
        "id": str(uuid.uuid4()), "thread_id": thread_id, "sender_id": current_user["id"],
        "sender_name": current_user["name"], "text": body.text, "created_at": datetime.now(timezone.utc),
    }
    await db.messages.insert_one(message)
    await db.message_threads.update_one(
        {"id": thread_id},
        {"$set": {"last_message_at": message["created_at"], "last_message_text": body.text,
                  f"last_read.{current_user['id']}": message["created_at"]}},
    )
    return serialize_doc(message)
