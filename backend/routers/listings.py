import uuid
import random
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from typing import Optional, List

from database import db, serialize_doc, serialize_list
from auth_utils import get_current_user
import ai_service
from seed_data import log_activity

router = APIRouter(prefix="/api/listings", tags=["listings"])


class ListingBody(BaseModel):
    title: str
    listing_type: str
    price: float
    security_deposit: Optional[float] = 0
    address: str
    city: str
    state: str
    zip: Optional[str] = None
    bedrooms: float = 0
    bathrooms: float = 1
    apartment_size: Optional[str] = None
    available_from: str
    available_to: Optional[str] = None
    kitchen_type: str = "both"
    gender_preference: str = "any"
    community_tags: List[str] = []
    amenities: List[str] = []
    rooms: List[dict] = []
    photos: List[str] = []
    description: str = ""
    nearest_university: Optional[str] = None


class ParseBody(BaseModel):
    text: str


class ReviewBody(BaseModel):
    rating: int
    text: str


@router.get("/mine")
async def my_listings(current_user=Depends(get_current_user)):
    docs = await db.listings.find({"owner_id": current_user["id"]}).sort("created_at", -1).to_list(500)
    return serialize_list(docs)


@router.get("/saved")
async def saved_listings(current_user=Depends(get_current_user)):
    saves = await db.saved.find({"user_id": current_user["id"]}).to_list(500)
    ids = [s["listing_id"] for s in saves]
    if not ids:
        return []
    docs = await db.listings.find({"id": {"$in": ids}}).to_list(500)
    result = serialize_list(docs)
    for r in result:
        r["is_saved"] = True
    return result


@router.get("")
async def browse_listings(
    search: Optional[str] = None,
    listing_type: Optional[str] = None,
    price_min: Optional[float] = None,
    price_max: Optional[float] = None,
    beds: Optional[float] = None,
    kitchen_type: Optional[str] = None,
    community_tag: Optional[str] = None,
    gender_preference: Optional[str] = None,
    city: Optional[str] = None,
    limit: int = 100,
):
    query = {"status": "active"}
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"city": {"$regex": search, "$options": "i"}},
            {"address": {"$regex": search, "$options": "i"}},
            {"nearest_university": {"$regex": search, "$options": "i"}},
        ]
    if listing_type:
        query["listing_type"] = listing_type
    if kitchen_type:
        query["kitchen_type"] = kitchen_type
    if gender_preference:
        query["gender_preference"] = gender_preference
    if city:
        query["city"] = {"$regex": city, "$options": "i"}
    if community_tag:
        query["community_tags"] = community_tag
    if price_min is not None or price_max is not None:
        price_q = {}
        if price_min is not None:
            price_q["$gte"] = price_min
        if price_max is not None:
            price_q["$lte"] = price_max
        query["price"] = price_q
    if beds is not None:
        query["bedrooms"] = {"$gte": beds}

    docs = await db.listings.find(query).sort("created_at", -1).to_list(limit)
    return serialize_list(docs)


@router.get("/{listing_id}")
async def get_listing(listing_id: str):
    doc = await db.listings.find_one({"id": listing_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Listing not found")
    return serialize_doc(doc)


@router.post("")
async def create_listing(body: ListingBody, current_user=Depends(get_current_user)):
    listing = body.dict()
    listing["id"] = str(uuid.uuid4())
    listing["owner_id"] = current_user["id"]
    listing["owner_name"] = current_user["name"]
    listing["owner_verification_status"] = current_user.get("verification_status", "unverified")
    listing["owner_is_student_verified"] = bool(current_user.get("is_student_verified"))
    listing["status"] = "active"
    listing["is_urgent"] = listing["listing_type"] == "lease_takeover"
    listing["distance_from_campus"] = round(random.uniform(0.2, 3.2), 1)
    if not listing.get("nearest_university"):
        listing["nearest_university"] = current_user.get("university", "Other")
    listing["created_at"] = datetime.now(timezone.utc)

    ai_result = await ai_service.generate_trust_score(listing)
    listing["trust_score"] = ai_result.get("trust_score", 78)
    listing["trust_reasons"] = ai_result.get("reasons", [])
    listing["verified_landlord"] = ai_result.get("verified_landlord", True)
    listing["images_authentic"] = ai_result.get("images_authentic", True)
    listing["rent_matches_market"] = ai_result.get("rent_matches_market", True)
    listing["address_verified"] = ai_result.get("address_verified", True)
    listing["ai_match_score"] = max(70, min(99, int(listing["trust_score"]) + random.randint(-3, 10)))

    await db.listings.insert_one(listing)
    await log_activity(f"New listing posted: {listing['title']} by {current_user['name']}")
    return serialize_doc(listing)


@router.put("/{listing_id}")
async def update_listing(listing_id: str, body: ListingBody, current_user=Depends(get_current_user)):
    existing = await db.listings.find_one({"id": listing_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if existing["owner_id"] != current_user["id"] and not current_user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Not authorized to edit this listing")
    update = body.dict()
    update["is_urgent"] = update["listing_type"] == "lease_takeover"
    await db.listings.update_one({"id": listing_id}, {"$set": update})
    doc = await db.listings.find_one({"id": listing_id})
    return serialize_doc(doc)


@router.delete("/{listing_id}")
async def delete_listing(listing_id: str, current_user=Depends(get_current_user)):
    existing = await db.listings.find_one({"id": listing_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if existing["owner_id"] != current_user["id"] and not current_user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Not authorized to delete this listing")
    await db.listings.delete_one({"id": listing_id})
    await db.saved.delete_many({"listing_id": listing_id})
    return {"message": "Listing deleted"}


@router.post("/parse")
async def parse_listing(body: ParseBody, current_user=Depends(get_current_user)):
    try:
        result = await ai_service.parse_listing_text(body.text)
        return result
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI parser failed: {str(e)}")


@router.post("/{listing_id}/save")
async def toggle_save(listing_id: str, current_user=Depends(get_current_user)):
    existing = await db.saved.find_one({"user_id": current_user["id"], "listing_id": listing_id})
    if existing:
        await db.saved.delete_one({"id": existing["id"]})
        return {"saved": False}
    await db.saved.insert_one({
        "id": str(uuid.uuid4()), "user_id": current_user["id"], "listing_id": listing_id,
        "created_at": datetime.now(timezone.utc),
    })
    return {"saved": True}


@router.get("/{listing_id}/reviews")
async def get_reviews(listing_id: str):
    docs = await db.reviews.find({"listing_id": listing_id}).sort("created_at", -1).to_list(200)
    return serialize_list(docs)


@router.post("/{listing_id}/reviews")
async def add_review(listing_id: str, body: ReviewBody, current_user=Depends(get_current_user)):
    review = {
        "id": str(uuid.uuid4()), "listing_id": listing_id, "user_id": current_user["id"],
        "user_name": current_user["name"], "avatar_url": current_user.get("avatar_url"),
        "rating": max(1, min(5, body.rating)), "text": body.text,
        "created_at": datetime.now(timezone.utc),
    }
    await db.reviews.insert_one(review)
    return serialize_doc(review)
