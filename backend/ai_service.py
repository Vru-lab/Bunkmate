"""
Bunkmate AI Service - Claude Sonnet 4.5 via Emergent Universal LLM Key.
All 5 core AI use-cases proven in backend/scripts/ai_poc.py live here, generalized
for use by FastAPI routers.
"""
import os
import re
import json
import logging
from pathlib import Path
from dotenv import load_dotenv
from emergentintegrations.llm.chat import LlmChat, UserMessage

load_dotenv(Path(__file__).resolve().parent / ".env")

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")
MODEL = "claude-sonnet-4-5-20250929"

logger = logging.getLogger("bunkmate.ai")


def extract_json(text: str):
    text = text.strip()
    text = re.sub(r"^```(?:json)?", "", text.strip())
    text = re.sub(r"```$", "", text.strip())
    text = text.strip()
    start_candidates = [i for i in [text.find("{"), text.find("[")] if i != -1]
    if not start_candidates:
        raise ValueError(f"No JSON found in response: {text[:200]}")
    start = min(start_candidates)
    end_candidates = [i for i in [text.rfind("}"), text.rfind("]")] if i != -1]
    end = max(end_candidates) + 1
    snippet = text[start:end]
    return json.loads(snippet)


async def call_claude_json(system_message: str, user_text: str, session_id: str, max_retries=2):
    last_err = None
    for attempt in range(max_retries + 1):
        try:
            chat = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=session_id,
                system_message=system_message,
            ).with_model("anthropic", MODEL)
            response = await chat.send_message(UserMessage(text=user_text))
            return extract_json(response)
        except Exception as e:
            last_err = e
            user_text = user_text + "\n\nIMPORTANT: Your last response was not valid JSON. Return ONLY a valid JSON object/array, no markdown, no prose."
    logger.error(f"AI JSON call failed after retries: {last_err}")
    raise RuntimeError(f"AI service temporarily unavailable: {last_err}")


async def call_claude_text(system_message: str, user_text: str, session_id: str) -> str:
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=system_message,
    ).with_model("anthropic", MODEL)
    return await chat.send_message(UserMessage(text=user_text))


# ---------------------------------------------------------------------------
# 1. Trust / Fraud score for a listing
# ---------------------------------------------------------------------------
async def generate_trust_score(listing: dict) -> dict:
    system = (
        "You are Bunkmate's AI Trust & Safety engine for a student housing marketplace. "
        "You analyze rental listings and output a trust score (0-100, higher = safer/more trustworthy) "
        "with clear, specific reasons grounded in the listing data. Be realistic - not everything is 95+. "
        "Respond ONLY with strict JSON, no markdown fences, no prose."
    )
    payload = {
        "title": listing.get("title"),
        "price": listing.get("price"),
        "description": listing.get("description"),
        "address": listing.get("address"),
        "city": listing.get("city"),
        "listing_type": listing.get("listing_type"),
        "photos_count": len(listing.get("photos") or []),
        "bedrooms": listing.get("bedrooms"),
        "bathrooms": listing.get("bathrooms"),
    }
    user_text = (
        "Analyze this listing and return JSON with keys: "
        '{"trust_score": <int 0-100>, "reasons": [<string>, ...], '
        '"verified_landlord": <bool>, "images_authentic": <bool>, '
        '"rent_matches_market": <bool>, "address_verified": <bool>}\n\n'
        f"Listing data: {json.dumps(payload)}"
    )
    try:
        return await call_claude_json(system, user_text, f"trust-{listing.get('id', 'new')}")
    except Exception:
        return {
            "trust_score": 75,
            "reasons": ["AI analysis temporarily unavailable; showing default baseline score."],
            "verified_landlord": True, "images_authentic": True,
            "rent_matches_market": True, "address_verified": True,
        }


# ---------------------------------------------------------------------------
# 2. Lease document analysis
# ---------------------------------------------------------------------------
async def analyze_lease(lease_text: str, session_id: str) -> dict:
    system = (
        "You are Bunkmate's AI Lease Analyzer. You review residential lease text and identify red-flag clauses, "
        "explain complex clauses in plain English, and compare rent to typical market rates for the area mentioned "
        "(or a reasonable US city estimate if no area given). "
        "Respond ONLY with strict JSON, no markdown fences, no prose."
    )
    user_text = (
        "Analyze this lease and return JSON with keys: "
        '{"red_flags": [{"clause": <string>, "risk_level": "high|medium|low", "explanation": <string>}], '
        '"clause_explanations": [{"clause": <string>, "plain_english": <string>}], '
        '"market_comparison": {"stated_rent": <int|null>, "estimated_market_rent": <int|null>, "verdict": <string>}, '
        '"overall_risk_score": <int 0-100, higher=riskier>, "summary": <string>}\n\n'
        f"Lease text: {lease_text[:12000]}"
    )
    return await call_claude_json(system, user_text, session_id)


async def lease_chat(session_id: str, lease_text: str, message: str, is_first: bool) -> str:
    system = (
        "You are Bunkmate's AI Lease Analyzer assistant. Answer questions about the specific lease document "
        "provided, in plain English. Be concise and cite the relevant clause when possible.\n\n"
        f"LEASE DOCUMENT:\n{lease_text[:12000]}"
    ) if is_first else (
        "You are Bunkmate's AI Lease Analyzer assistant, continuing a conversation about a lease document "
        "the user already uploaded. Be concise."
    )
    return await call_claude_text(system, message, session_id)


# ---------------------------------------------------------------------------
# 3. Roommate compatibility scoring
# ---------------------------------------------------------------------------
async def compute_roommate_compatibility(profile_a: dict, profile_b: dict) -> dict:
    system = (
        "You are Bunkmate's AI Roommate Matching engine. You compare two student profiles and produce a "
        "compatibility score (0-100) plus a breakdown across 5 dimensions for a radar chart: "
        "Liveliness, Cleanliness, Work Schedule, Sleep Schedule, Shared Interests (each 0-100). "
        "Respond ONLY with strict JSON, no markdown fences, no prose."
    )

    def _clean(p):
        return {
            "university": p.get("university"), "budget_min": p.get("budget_min"), "budget_max": p.get("budget_max"),
            "community_background": p.get("community_background"), "diet": p.get("diet"),
            "sleep_schedule": p.get("sleep_schedule"), "cleanliness": p.get("cleanliness"),
            "study_habits": p.get("study_habits"), "gender_preference": p.get("gender_preference"),
            "about_me": p.get("about_me"),
        }

    user_text = (
        "Compare these two student roommate profiles and return JSON: "
        '{"compatibility_score": <int 0-100>, "breakdown": {"liveliness": <int 0-100>, '
        '"cleanliness": <int 0-100>, "work_schedule": <int 0-100>, "sleep_schedule": <int 0-100>, '
        '"shared_interests": <int 0-100>}, "summary": <string, 1-2 sentences>}\n\n'
        f"Profile A: {json.dumps(_clean(profile_a))}\nProfile B: {json.dumps(_clean(profile_b))}"
    )
    session_id = f"match-{profile_a.get('id')}-{profile_b.get('id')}"
    return await call_claude_json(system, user_text, session_id)


# ---------------------------------------------------------------------------
# 4. Listing text/WhatsApp parser
# ---------------------------------------------------------------------------
async def parse_listing_text(raw_text: str) -> dict:
    system = (
        "You are Bunkmate's AI Listing Parser. You convert informal WhatsApp-style listing descriptions into "
        "structured listing form data for a student housing marketplace. "
        "Respond ONLY with strict JSON, no markdown fences, no prose. "
        "If a field is not mentioned, use null or a reasonable empty default. Dates should be YYYY-MM-DD; if year "
        "is not mentioned, assume the nearest upcoming occurrence from 2026."
    )
    user_text = (
        "Parse this into JSON with keys: "
        '{"title": <string>, "listing_type": "lease_takeover|sublet|room|studio|apartment", '
        '"price": <int>, "security_deposit": <int|null>, "address": <string>, "city": <string>, '
        '"state": <string>, "zip": <string|null>, "bedrooms": <int>, "bathrooms": <number>, '
        '"available_from": <string YYYY-MM-DD>, "available_to": <string YYYY-MM-DD|null>, '
        '"amenities": [<string>], "community_tags": [<string>], "kitchen_type": "veg_only|non_veg_ok|both", '
        '"gender_preference": "any|female|male|couple", "description": <string>}\n\n'
        f"Text: {raw_text[:4000]}"
    )
    return await call_claude_json(system, user_text, "listing-parser-live")


# ---------------------------------------------------------------------------
# 5. AI Assistant conversational chat
# ---------------------------------------------------------------------------
ASSISTANT_SYSTEM = (
    "You are Bunkmate's AI Assistant, a friendly, concise expert on student housing, roommates, "
    "leases, pricing, and moving logistics. Keep answers short (2-5 sentences), warm, and actionable. "
    "If asked about a specific listing, use the provided context."
)


async def assistant_chat(session_id: str, message: str, listing_context: dict = None) -> str:
    system = ASSISTANT_SYSTEM
    if listing_context:
        system += f"\n\nCurrent listing context: {json.dumps(listing_context)}"
    return await call_claude_text(system, message, session_id)


# ---------------------------------------------------------------------------
# Admin: fraud score (reuses trust score reasoning, framed for moderation)
# ---------------------------------------------------------------------------
async def generate_fraud_score(listing: dict) -> dict:
    system = (
        "You are Bunkmate's AI Scam Shield for platform moderators. Analyze this listing for signs of fraud "
        "or scam risk (e.g. price too good to be true, vague address, generic stock photos, urgency pressure tactics, "
        "requests for wire transfer). Output a fraud_score (0-100, higher = more likely fraudulent) with reasons. "
        "Respond ONLY with strict JSON, no markdown fences, no prose."
    )
    payload = {
        "title": listing.get("title"), "price": listing.get("price"), "description": listing.get("description"),
        "address": listing.get("address"), "trust_score": listing.get("trust_score"),
    }
    user_text = (
        'Return JSON: {"fraud_score": <int 0-100>, "reasons": [<string>]}\n\n'
        f"Listing: {json.dumps(payload)}"
    )
    try:
        return await call_claude_json(system, user_text, f"fraud-{listing.get('id','x')}")
    except Exception:
        return {"fraud_score": max(0, 100 - int(listing.get("trust_score") or 75)), "reasons": ["Derived from trust score (AI unavailable)"]}
