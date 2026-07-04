import logging
from fastapi import FastAPI, APIRouter
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).resolve().parent / ".env")

from seed_data import seed_database
from database import db
from routers import auth, listings, roommates, messages, tours, ai, admin, misc

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("bunkmate")

app = FastAPI(title="Bunkmate API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_router = APIRouter(prefix="/api")


@api_router.get("/health")
async def health():
    return {"status": "ok", "service": "bunkmate-api"}


app.include_router(api_router)
app.include_router(auth.router)
app.include_router(listings.router)
app.include_router(roommates.router)
app.include_router(messages.router)
app.include_router(tours.router)
app.include_router(ai.router)
app.include_router(admin.router)
app.include_router(misc.router)


@app.on_event("startup")
async def on_startup():
    try:
        result = await seed_database()
        logger.info(f"Seed check: {result}")
    except Exception as e:
        logger.error(f"Seeding failed (will continue running): {e}")

    # Backfill owner_verification_status onto existing listings so cards can render tags
    try:
        missing = await db.listings.count_documents({"owner_verification_status": {"$exists": False}})
        if missing:
            async for listing in db.listings.find({"owner_verification_status": {"$exists": False}}):
                owner = await db.users.find_one({"id": listing.get("owner_id")})
                status = (owner or {}).get("verification_status", "unverified")
                is_sv = bool((owner or {}).get("is_student_verified"))
                await db.listings.update_one(
                    {"_id": listing["_id"]},
                    {"$set": {"owner_verification_status": status, "owner_is_student_verified": is_sv}},
                )
            logger.info(f"Backfilled owner_verification_status on {missing} listings")
    except Exception as e:
        logger.error(f"Owner verification backfill failed: {e}")
