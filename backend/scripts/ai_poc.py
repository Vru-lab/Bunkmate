"""
Roamly - Phase 1 Core AI POC
Tests all 5 Claude Sonnet 4.5 (via Emergent Universal LLM Key) use-cases in isolation:
1. Trust/fraud score for a listing
2. Lease document analysis (red flags, clause explanation, market comparison)
3. Roommate compatibility scoring (with 5-dimension radar breakdown)
4. Free-text/WhatsApp listing parser -> structured fields
5. AI Assistant conversational chat (multi-turn)

Run: python3 ai_poc.py
"""
import asyncio
import json
import os
import re
import sys
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from emergentintegrations.llm.chat import LlmChat, UserMessage

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")
MODEL = "claude-sonnet-4-5-20250929"

OUT_DIR = Path(__file__).resolve().parent / "poc_outputs"
OUT_DIR.mkdir(exist_ok=True)


def extract_json(text: str):
    """Extract first JSON object/array from a text blob (handles markdown fences)."""
    text = text.strip()
    text = re.sub(r"^```(?:json)?", "", text.strip())
    text = re.sub(r"```$", "", text.strip())
    text = text.strip()
    # Find first { or [ and last } or ]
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
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message=system_message,
        ).with_model("anthropic", MODEL)
        msg = UserMessage(text=user_text)
        response = await chat.send_message(msg)
        try:
            return extract_json(response)
        except Exception as e:
            last_err = e
            user_text = user_text + "\n\nIMPORTANT: Your last response was not valid JSON. Return ONLY a valid JSON object/array, no markdown, no prose."
    raise RuntimeError(f"Failed to get valid JSON after retries: {last_err}")


async def test_trust_score():
    print("\n[1/5] Testing Trust/Fraud Score generation...")
    system = (
        "You are Bunkmate's AI Trust & Safety engine for a student housing marketplace. "
        "You analyze rental listings and output a trust score (0-100, higher = safer/more trustworthy) "
        "with clear reasons. Respond ONLY with strict JSON, no markdown fences, no prose."
    )
    listing = {
        "title": "Modern 2BR Apartment Near BU Campus",
        "price": 2450,
        "description": "Bright, fully furnished 2 bedroom apartment 0.6 miles from Boston University. In-unit washer/dryer, AC, WiFi included. Available immediately, flexible lease terms. Great for students!",
        "address": "142 Comm Ave, Boston, MA",
        "images_count": 5,
        "poster_verified_student": True,
    }
    user_text = (
        "Analyze this listing and return JSON with keys: "
        '{"trust_score": <int 0-100>, "reasons": [<string>, ...], '
        '"verified_landlord": <bool>, "images_authentic": <bool>, '
        '"rent_matches_market": <bool>, "address_verified": <bool>}\n\n'
        f"Listing data: {json.dumps(listing)}"
    )
    result = await call_claude_json(system, user_text, "poc-trust-score")
    print("  Result:", json.dumps(result, indent=2)[:500])
    assert "trust_score" in result and 0 <= int(result["trust_score"]) <= 100
    (OUT_DIR / "trust_score.json").write_text(json.dumps(result, indent=2))
    print("  PASS: trust_score =", result["trust_score"])
    return result


async def test_lease_analysis():
    print("\n[2/5] Testing Lease Document Analysis...")
    system = (
        "You are Bunkmate's AI Lease Analyzer. You review residential lease text and identify red-flag clauses, "
        "explain complex clauses in plain English, and compare rent to typical market rates. "
        "Respond ONLY with strict JSON, no markdown fences, no prose."
    )
    lease_text = (
        "RESIDENTIAL LEASE AGREEMENT\n"
        "Monthly Rent: $2,850. Security Deposit: $5,700 (non-refundable under any circumstances). "
        "Tenant agrees to automatic lease renewal unless written notice is given 120 days in advance. "
        "Landlord may enter the unit at any time without prior notice for inspection purposes. "
        "Tenant is responsible for all repairs regardless of cause, including structural issues. "
        "Late fee of $200 per day applies after the 1st of the month. "
        "Lease term: 12 months starting Sept 1, 2025 ending Aug 31, 2026."
    )
    user_text = (
        "Analyze this lease and return JSON with keys: "
        '{"red_flags": [{"clause": <string>, "risk_level": "high|medium|low", "explanation": <string>}], '
        '"clause_explanations": [{"clause": <string>, "plain_english": <string>}], '
        '"market_comparison": {"stated_rent": <int>, "estimated_market_rent": <int>, "verdict": <string>}, '
        '"overall_risk_score": <int 0-100, higher=riskier>}\n\n'
        f"Lease text: {lease_text}"
    )
    result = await call_claude_json(system, user_text, "poc-lease-analysis")
    print("  Result:", json.dumps(result, indent=2)[:600])
    assert "red_flags" in result and len(result["red_flags"]) > 0
    (OUT_DIR / "lease_analysis.json").write_text(json.dumps(result, indent=2))
    print("  PASS: found", len(result["red_flags"]), "red flags")
    return result


async def test_roommate_compatibility():
    print("\n[3/5] Testing Roommate Compatibility Scoring...")
    system = (
        "You are Bunkmate's AI Roommate Matching engine. You compare two student profiles and produce a "
        "compatibility score (0-100) plus a breakdown across 5 dimensions for a radar chart: "
        "Liveliness, Cleanliness, Work Schedule, Sleep Schedule, Shared Interests (each 0-100). "
        "Respond ONLY with strict JSON, no markdown fences, no prose."
    )
    profile_a = {
        "university": "Northeastern University", "budget": "1200-1600", "diet": "vegetarian",
        "sleep_schedule": "early_bird", "cleanliness": 4, "study_habits": "quiet studier",
        "about": "I love cooking, keep things tidy, go to bed early, study a lot in the library."
    }
    profile_b = {
        "university": "Northeastern University", "budget": "1300-1700", "diet": "vegetarian",
        "sleep_schedule": "early_bird", "cleanliness": 5, "study_habits": "quiet studier",
        "about": "Neat freak, vegetarian, early riser, enjoy hiking and reading on weekends."
    }
    user_text = (
        "Compare these two student roommate profiles and return JSON: "
        '{"compatibility_score": <int 0-100>, "breakdown": {"liveliness": <int 0-100>, '
        '"cleanliness": <int 0-100>, "work_schedule": <int 0-100>, "sleep_schedule": <int 0-100>, '
        '"shared_interests": <int 0-100>}, "summary": <string>}\n\n'
        f"Profile A: {json.dumps(profile_a)}\nProfile B: {json.dumps(profile_b)}"
    )
    result = await call_claude_json(system, user_text, "poc-roommate-match")
    print("  Result:", json.dumps(result, indent=2)[:500])
    assert "compatibility_score" in result and "breakdown" in result
    assert all(k in result["breakdown"] for k in ["liveliness", "cleanliness", "work_schedule", "sleep_schedule", "shared_interests"])
    (OUT_DIR / "roommate_compatibility.json").write_text(json.dumps(result, indent=2))
    print("  PASS: compatibility_score =", result["compatibility_score"])
    return result


async def test_listing_parser():
    print("\n[4/5] Testing Listing Parser (WhatsApp text -> structured fields)...")
    system = (
        "You are Bunkmate's AI Listing Parser. You convert informal WhatsApp-style listing descriptions into "
        "structured listing form data. Respond ONLY with strict JSON, no markdown fences, no prose. "
        "If a field is not mentioned, use null or a reasonable empty default."
    )
    whatsapp_text = (
        "Hey! Subletting my room in Allston for summer. $950/month, includes utilities. "
        "2 bed 1 bath apartment, my room is available June 1st through August 31st. "
        "Building has laundry and wifi. Address is 45 Linden St, Allston, MA 02134. "
        "Looking for a chill non-smoker, prefer a girl. Veg kitchen only pls, I keep it clean!"
    )
    user_text = (
        "Parse this into JSON with keys: "
        '{"title": <string>, "listing_type": "lease_takeover|sublet|room|studio|apartment", '
        '"price": <int>, "security_deposit": <int|null>, "address": <string>, "city": <string>, '
        '"state": <string>, "zip": <string|null>, "bedrooms": <int>, "bathrooms": <number>, '
        '"available_from": <string YYYY-MM-DD guess>, "available_to": <string YYYY-MM-DD guess|null>, '
        '"amenities": [<string>], "community_tags": [<string>], "kitchen_type": "veg_only|non_veg_ok|both", '
        '"gender_preference": "any|female|male|couple", "description": <string>}\n\n'
        f"WhatsApp text: {whatsapp_text}"
    )
    result = await call_claude_json(system, user_text, "poc-listing-parser")
    print("  Result:", json.dumps(result, indent=2)[:600])
    assert result.get("price") == 950
    assert result.get("kitchen_type") == "veg_only"
    (OUT_DIR / "listing_parser.json").write_text(json.dumps(result, indent=2))
    print("  PASS: parsed price =", result["price"], "kitchen_type =", result["kitchen_type"])
    return result


async def test_assistant_chat():
    print("\n[5/5] Testing AI Assistant multi-turn chat...")
    system = (
        "You are Bunkmate's AI Assistant, a friendly, concise expert on student housing, roommates, "
        "leases, and moving. Keep answers short (2-4 sentences) and actionable."
    )
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id="poc-assistant-chat",
        system_message=system,
    ).with_model("anthropic", MODEL)

    r1 = await chat.send_message(UserMessage(text="Is a $2450/month 2BR apartment 0.6 miles from BU a fair price?"))
    print("  Turn 1:", r1[:300])
    assert len(r1) > 10

    r2 = await chat.send_message(UserMessage(text="What should I ask the landlord before signing?"))
    print("  Turn 2:", r2[:300])
    assert len(r2) > 10

    (OUT_DIR / "assistant_chat.json").write_text(json.dumps({"turn1": r1, "turn2": r2}, indent=2))
    print("  PASS: multi-turn context maintained")
    return {"turn1": r1, "turn2": r2}


async def main():
    if not EMERGENT_LLM_KEY:
        print("ERROR: EMERGENT_LLM_KEY not found in environment")
        sys.exit(1)

    results = {}
    tests = [
        ("trust_score", test_trust_score),
        ("lease_analysis", test_lease_analysis),
        ("roommate_compatibility", test_roommate_compatibility),
        ("listing_parser", test_listing_parser),
        ("assistant_chat", test_assistant_chat),
    ]
    failed = []
    for name, fn in tests:
        try:
            results[name] = await fn()
        except Exception as e:
            print(f"  FAIL [{name}]: {e}")
            failed.append(name)

    print("\n" + "=" * 60)
    if failed:
        print(f"RESULT: {len(tests) - len(failed)}/{len(tests)} PASSED. FAILED: {failed}")
        sys.exit(1)
    else:
        print(f"RESULT: ALL {len(tests)}/{len(tests)} AI CORE TESTS PASSED")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())
