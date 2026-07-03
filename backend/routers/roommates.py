import asyncio
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List

from database import db, serialize_doc, serialize_list
from auth_utils import get_current_user
import ai_service

router = APIRouter(prefix="/api/roommates", tags=["roommates"])


class ProfileBody(BaseModel):
    university: str
    arrival_date: str
    budget_min: float
    budget_max: float
    community_background: Optional[str] = ""
    diet: str = "non_vegetarian"
    sleep_schedule: str = "early_bird"
    cleanliness: int = 3
    study_habits: Optional[str] = ""
    gender_preference: str = "any"
    about_me: Optional[str] = ""


@router.get("/profile")
async def get_profile(current_user=Depends(get_current_user)):
    doc = await db.roommate_profiles.find_one({"user_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="No roommate profile yet")
    return serialize_doc(doc)


@router.post("/profile")
async def upsert_profile(body: ProfileBody, current_user=Depends(get_current_user)):
    existing = await db.roommate_profiles.find_one({"user_id": current_user["id"]})
    data = body.dict()
    data["user_id"] = current_user["id"]
    data["name"] = current_user["name"]
    data["avatar_url"] = current_user.get("avatar_url")
    if existing:
        await db.roommate_profiles.update_one({"id": existing["id"]}, {"$set": data})
        doc = await db.roommate_profiles.find_one({"id": existing["id"]})
    else:
        data["id"] = str(uuid.uuid4())
        data["created_at"] = datetime.now(timezone.utc)
        await db.roommate_profiles.insert_one(data)
        doc = data
    return serialize_doc(doc)


def _pair_key(a: str, b: str) -> str:
    return "_".join(sorted([a, b]))


@router.get("/matches")
async def get_matches(current_user=Depends(get_current_user)):
    my_profile = await db.roommate_profiles.find_one({"user_id": current_user["id"]})
    if not my_profile:
        raise HTTPException(status_code=400, detail="Create your roommate profile first")

    candidates = await db.roommate_profiles.find({"user_id": {"$ne": current_user["id"]}}).to_list(25)

    async def score_candidate(cand):
        key = _pair_key(my_profile["id"], cand["id"])
        cached = await db.compatibility_cache.find_one({"pair_key": key})
        if cached:
            score_data = cached
        else:
            try:
                score_data = await asyncio.wait_for(ai_service.compute_roommate_compatibility(my_profile, cand), timeout=12)
            except Exception:
                score_data = {"compatibility_score": 70, "breakdown": {"liveliness": 70, "cleanliness": 70, "work_schedule": 70, "sleep_schedule": 70, "shared_interests": 70}, "summary": "AI matching temporarily unavailable; showing baseline score."}
            score_data["pair_key"] = key
            score_data["id"] = str(uuid.uuid4())
            score_data["computed_at"] = datetime.now(timezone.utc)
            try:
                await db.compatibility_cache.insert_one(dict(score_data))
            except Exception:
                pass
        return {
            "profile": serialize_doc(cand),
            "compatibility_score": score_data.get("compatibility_score", 70),
            "breakdown": score_data.get("breakdown", {}),
            "summary": score_data.get("summary", ""),
        }

    results = await asyncio.gather(*[score_candidate(c) for c in candidates])
    results = sorted(results, key=lambda r: r["compatibility_score"], reverse=True)
    return results[:3]
