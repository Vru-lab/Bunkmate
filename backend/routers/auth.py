import re
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr

from database import db, serialize_doc
from auth_utils import hash_password, verify_password, create_access_token, is_edu_email, get_current_user
from seed_data import log_activity

router = APIRouter(prefix="/api/auth", tags=["auth"])

UNIVERSITIES = ["Harvard", "MIT", "BU", "Northeastern", "Tufts", "NYU", "UCLA", "Stanford", "Stevens", "Columbia", "Other"]


def _validate_password(pw: str) -> None:
    """Enforce the same rules the Bunkmate signup UI shows the user."""
    if len(pw) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    if not re.search(r"[A-Za-z]", pw):
        raise HTTPException(status_code=400, detail="Password must contain at least one letter")
    if not re.search(r"[0-9]", pw):
        raise HTTPException(status_code=400, detail="Password must contain at least one number")
    if not re.search(r"[^A-Za-z0-9]", pw):
        raise HTTPException(status_code=400, detail="Password must contain at least one special character")


class SignupBody(BaseModel):
    name: str
    email: EmailStr
    password: str
    university: str | None = None


class LoginBody(BaseModel):
    email: EmailStr
    password: str


class ProfileUpdateBody(BaseModel):
    name: str | None = None
    university: str | None = None
    bio: str | None = None


def _public_user(user: dict) -> dict:
    u = dict(user)
    u.pop("password_hash", None)
    return u


@router.post("/signup")
async def signup(body: SignupBody):
    _validate_password(body.password)
    existing = await db.users.find_one({"email": body.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists")
    verified = is_edu_email(body.email)
    user = {
        "id": str(uuid.uuid4()),
        "name": body.name.strip(),
        "email": body.email.lower(),
        "password_hash": hash_password(body.password),
        "university": body.university or "",
        "is_student_verified": verified,
        "verification_status": "verified" if verified else "unverified",
        "is_admin": False,
        "is_banned": False,
        "avatar_url": f"https://ui-avatars.com/api/?name={body.name.replace(' ', '+')}&background=7c3aed&color=fff&size=256",
        "bio": "",
        "referral_code": str(uuid.uuid4())[:8].upper(),
        "wallet_balance": 0,
        "created_at": datetime.now(timezone.utc),
    }
    await db.users.insert_one(user)
    await log_activity(f"New user signed up: {user['name']} ({user['email']})")
    token = create_access_token(user["id"], user["email"])
    return {"token": token, "user": _public_user(serialize_doc(user))}


@router.post("/login")
async def login(body: LoginBody):
    user = await db.users.find_one({"email": body.email.lower()})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if user.get("is_banned"):
        raise HTTPException(status_code=403, detail="This account has been suspended")
    token = create_access_token(user["id"], user["email"])
    return {"token": token, "user": _public_user(serialize_doc(user))}


@router.get("/me")
async def me(current_user=Depends(get_current_user)):
    return _public_user(current_user)


@router.put("/me")
async def update_me(body: ProfileUpdateBody, current_user=Depends(get_current_user)):
    update = {k: v for k, v in body.dict().items() if v is not None}
    if update:
        await db.users.update_one({"id": current_user["id"]}, {"$set": update})
    user = await db.users.find_one({"id": current_user["id"]})
    return _public_user(serialize_doc(user))


@router.post("/request-verification")
async def request_verification(current_user=Depends(get_current_user)):
    existing = await db.verification_requests.find_one({"user_id": current_user["id"], "status": "pending"})
    if existing:
        return {"message": "Verification already pending review"}
    await db.verification_requests.insert_one({
        "id": str(uuid.uuid4()), "user_id": current_user["id"], "user_name": current_user["name"],
        "user_email": current_user["email"], "document_type": "Government ID", "status": "pending",
        "created_at": datetime.now(timezone.utc),
    })
    await db.users.update_one({"id": current_user["id"]}, {"$set": {"verification_status": "pending"}})
    await log_activity(f"{current_user['name']} requested ID verification")
    return {"message": "Verification request submitted for admin review"}


@router.get("/universities")
async def universities():
    return UNIVERSITIES
