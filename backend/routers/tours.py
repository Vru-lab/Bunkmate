import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional

from database import db, serialize_doc, serialize_list
from auth_utils import get_current_user
from seed_data import log_activity

router = APIRouter(prefix="/api/tours", tags=["tours"])


class TourRequestBody(BaseModel):
    listing_id: str
    requested_date: str
    message: Optional[str] = ""


class TourStatusBody(BaseModel):
    status: str


@router.post("")
async def request_tour(body: TourRequestBody, current_user=Depends(get_current_user)):
    listing = await db.listings.find_one({"id": body.listing_id})
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing["owner_id"] == current_user["id"]:
        raise HTTPException(status_code=400, detail="You cannot request a tour of your own listing")
    tour = {
        "id": str(uuid.uuid4()), "listing_id": body.listing_id, "listing_title": listing["title"],
        "listing_photo": (listing.get("photos") or [None])[0],
        "requester_id": current_user["id"], "requester_name": current_user["name"],
        "host_id": listing["owner_id"], "host_name": listing["owner_name"],
        "status": "pending", "requested_date": body.requested_date, "message": body.message,
        "created_at": datetime.now(timezone.utc),
    }
    await db.tours.insert_one(tour)
    await log_activity(f"{current_user['name']} requested a tour for {listing['title']}")
    return serialize_doc(tour)


@router.get("/incoming")
async def incoming_tours(current_user=Depends(get_current_user)):
    docs = await db.tours.find({"host_id": current_user["id"]}).sort("created_at", -1).to_list(200)
    return serialize_list(docs)


@router.get("/outgoing")
async def outgoing_tours(current_user=Depends(get_current_user)):
    docs = await db.tours.find({"requester_id": current_user["id"]}).sort("created_at", -1).to_list(200)
    return serialize_list(docs)


@router.put("/{tour_id}")
async def update_tour(tour_id: str, body: TourStatusBody, current_user=Depends(get_current_user)):
    tour = await db.tours.find_one({"id": tour_id})
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    if body.status in ("accepted", "declined") and tour["host_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the host can accept or decline")
    if body.status == "cancelled" and tour["requester_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the requester can cancel")
    await db.tours.update_one({"id": tour_id}, {"$set": {"status": body.status}})
    doc = await db.tours.find_one({"id": tour_id})
    return serialize_doc(doc)
