import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

from database import db, serialize_doc, serialize_list
from auth_utils import get_current_admin
import ai_service
from seed_data import seed_database, log_activity

router = APIRouter(prefix="/api/admin", tags=["admin"])


class ModerateBody(BaseModel):
    action: str  # approve | flag | remove


class VerificationActionBody(BaseModel):
    action: str  # approve | reject


class BanBody(BaseModel):
    ban: bool = True


@router.get("/stats")
async def stats(admin=Depends(get_current_admin)):
    return {
        "total_users": await db.users.count_documents({}),
        "total_listings": await db.listings.count_documents({}),
        "active_listings": await db.listings.count_documents({"status": "active"}),
        "flagged_listings": await db.listings.count_documents({"status": "flagged"}),
        "removed_listings": await db.listings.count_documents({"status": "removed"}),
        "total_messages": await db.messages.count_documents({}),
        "total_matches": await db.compatibility_cache.count_documents({}),
        "pending_verifications": await db.verification_requests.count_documents({"status": "pending"}),
        "pending_reports": await db.reports.count_documents({"status": "pending"}),
        "total_tours": await db.tours.count_documents({}),
    }


@router.get("/listings")
async def all_listings(admin=Depends(get_current_admin)):
    docs = await db.listings.find({}).sort("created_at", -1).to_list(500)
    result = []
    for d in docs:
        if "fraud_score" not in d:
            fraud = await ai_service.generate_fraud_score(d)
            await db.listings.update_one({"id": d["id"]}, {"$set": {"fraud_score": fraud.get("fraud_score", 20), "fraud_reasons": fraud.get("reasons", [])}})
            d["fraud_score"] = fraud.get("fraud_score", 20)
            d["fraud_reasons"] = fraud.get("reasons", [])
        result.append(serialize_doc(d))
    return result


@router.put("/listings/{listing_id}/moderate")
async def moderate_listing(listing_id: str, body: ModerateBody, admin=Depends(get_current_admin)):
    status_map = {"approve": "active", "flag": "flagged", "remove": "removed"}
    if body.action not in status_map:
        raise HTTPException(status_code=400, detail="Invalid action")
    await db.listings.update_one({"id": listing_id}, {"$set": {"status": status_map[body.action]}})
    await log_activity(f"Admin {body.action}d listing {listing_id}")
    doc = await db.listings.find_one({"id": listing_id})
    return serialize_doc(doc)


@router.get("/verification-queue")
async def verification_queue(admin=Depends(get_current_admin)):
    docs = await db.verification_requests.find({}).sort("created_at", -1).to_list(200)
    return serialize_list(docs)


@router.put("/verification-queue/{request_id}")
async def act_on_verification(request_id: str, body: VerificationActionBody, admin=Depends(get_current_admin)):
    req = await db.verification_requests.find_one({"id": request_id})
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    new_status = "approved" if body.action == "approve" else "rejected"
    await db.verification_requests.update_one({"id": request_id}, {"$set": {"status": new_status}})
    if body.action == "approve":
        await db.users.update_one({"id": req["user_id"]}, {"$set": {"verification_status": "verified", "is_student_verified": True}})
    else:
        await db.users.update_one({"id": req["user_id"]}, {"$set": {"verification_status": "unverified"}})
    await log_activity(f"Admin {new_status} ID verification for {req['user_name']}")
    return {"message": f"Verification {new_status}"}


@router.get("/reports")
async def get_reports(admin=Depends(get_current_admin)):
    docs = await db.reports.find({}).sort("created_at", -1).to_list(200)
    result = []
    for d in docs:
        user = await db.users.find_one({"id": d["reported_user_id"]})
        item = serialize_doc(d)
        item["reported_user_banned"] = bool(user.get("is_banned")) if user else False
        result.append(item)
    return result


@router.put("/reports/{report_id}/ban")
async def ban_user(report_id: str, body: BanBody, admin=Depends(get_current_admin)):
    report = await db.reports.find_one({"id": report_id})
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    user_id = report["reported_user_id"]
    await db.users.update_one({"id": user_id}, {"$set": {"is_banned": body.ban}})
    if body.ban:
        await db.listings.update_many({"owner_id": user_id}, {"$set": {"status": "flagged"}})
        await db.reports.update_one({"id": report_id}, {"$set": {"status": "resolved"}})
        await log_activity(f"Admin banned user {report.get('reported_user_name')} and flagged their listings")
    else:
        await log_activity(f"Admin unbanned user {report.get('reported_user_name')}")
    return {"message": "User banned" if body.ban else "User unbanned"}


@router.get("/activity")
async def activity_feed(admin=Depends(get_current_admin)):
    docs = await db.activity_log.find({}).sort("created_at", -1).to_list(50)
    return serialize_list(docs)


@router.post("/reset-demo-data")
async def reset_demo_data(admin=Depends(get_current_admin)):
    result = await seed_database(force=True)
    return result
