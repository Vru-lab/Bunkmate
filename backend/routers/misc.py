import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

from database import db, serialize_doc, serialize_list
from auth_utils import get_current_user

router = APIRouter(prefix="/api", tags=["misc"])


class ReportBody(BaseModel):
    reason: str


@router.get("/wallet")
async def get_wallet(current_user=Depends(get_current_user)):
    referral_count = await db.users.count_documents({"referred_by": current_user["id"]})
    return {
        "balance": current_user.get("wallet_balance", 0),
        "referral_code": current_user.get("referral_code"),
        "referral_link": f"https://bunkmate.app/join?ref={current_user.get('referral_code')}",
        "referrals_count": referral_count,
        "reward_per_referral": 25,
        "transactions": [],
    }


@router.post("/users/{user_id}/report")
async def report_user(user_id: str, body: ReportBody, current_user=Depends(get_current_user)):
    reported = await db.users.find_one({"id": user_id})
    if not reported:
        raise HTTPException(status_code=404, detail="User not found")
    report = {
        "id": str(uuid.uuid4()), "reported_user_id": user_id, "reported_user_name": reported["name"],
        "reporter_id": current_user["id"], "reason": body.reason, "status": "pending",
        "created_at": datetime.now(timezone.utc),
    }
    await db.reports.insert_one(report)
    return serialize_doc(report)


@router.get("/reviews/mine")
async def my_written_reviews(current_user=Depends(get_current_user)):
    docs = await db.reviews.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(200)
    result = []
    for d in docs:
        listing = await db.listings.find_one({"id": d["listing_id"]})
        item = serialize_doc(d)
        item["listing_title"] = listing["title"] if listing else "Listing removed"
        result.append(item)
    return result


@router.get("/reviews/received")
async def reviews_on_my_listings(current_user=Depends(get_current_user)):
    my_listings = await db.listings.find({"owner_id": current_user["id"]}).to_list(500)
    listing_ids = [l["id"] for l in my_listings]
    if not listing_ids:
        return []
    docs = await db.reviews.find({"listing_id": {"$in": listing_ids}}).sort("created_at", -1).to_list(500)
    id_to_title = {l["id"]: l["title"] for l in my_listings}
    result = []
    for d in docs:
        item = serialize_doc(d)
        item["listing_title"] = id_to_title.get(d["listing_id"], "Listing")
        result.append(item)
    return result
