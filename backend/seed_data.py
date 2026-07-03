"""
Bunkmate seed data: demo user, admin user, seed hosts, 15 listings across
Boston/Cambridge/Somerville/Allston/Jersey City/NYC, 5 roommate profiles,
a couple of reports, and activity log entries.

Idempotent: safe to call multiple times (checks for demo user first) and
exposes reset_demo_data() for the admin "Reset Demo Data" button.
"""
import uuid
import random
from datetime import datetime, timezone, timedelta

from database import db
from auth_utils import hash_password, is_edu_email
from ai_service import generate_trust_score

random.seed(42)

LIVING_ROOM_IMAGES = [
    "https://images.unsplash.com/photo-1724582586458-a51791349977?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1688646953306-5ec93eab8c06?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1564078516393-cf04bd966897?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1724582586529-62622e50c0b3?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.pexels.com/photos/8146330/pexels-photo-8146330.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/7587828/pexels-photo-7587828.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
]
BEDROOM_IMAGES = [
    "https://images.unsplash.com/photo-1612152605347-f93296cb657d?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/flagged/photo-1573168710865-2e4c680d921a?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1499916078039-922301b0eb9b?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1552558636-f6a8f071c2b3?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.pexels.com/photos/3999070/pexels-photo-3999070.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/8089268/pexels-photo-8089268.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
]
KITCHEN_IMAGES = [
    "https://images.unsplash.com/photo-1702014861449-202805baa272?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1702014859908-d48b9b844240?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1702014861373-527115231f8c?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1630699376331-7d70d7a3e417?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
]
AVATAR_IMAGES = [
    "https://images.unsplash.com/photo-1758270702471-fc6fe6506afc?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1758270703124-b65dce9a2bec?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1778110827669-4f16d6d91e8f?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://images.unsplash.com/photo-1611181355758-089959e2cfb2?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
    "https://ui-avatars.com/api/?name=Roommate&background=7c3aed&color=fff&size=256",
]

UNIVERSITIES = ["Harvard", "MIT", "BU", "Northeastern", "Tufts", "NYU", "UCLA", "Stanford", "Stevens", "Columbia", "Other"]

AMENITIES_POOL = ["Washer/dryer", "Dishwasher", "AC", "WiFi", "Gym", "Elevator", "Parking", "Rooftop", "Pool",
                   "Furnished", "Balcony", "Garden", "Pet-Friendly", "Fireplace", "Storage"]
COMMUNITY_TAGS_POOL = ["Gujarati", "South Indian", "North Indian", "Punjabi", "Bengali", "Tamil", "Telugu",
                        "Marathi", "Chinese", "Korean", "Vegetarian kitchen", "LGBTQ+ friendly", "Quiet household",
                        "Students only", "Non-smokers", "Working professionals", "Party friendly"]


def _now():
    return datetime.now(timezone.utc)


SEED_HOSTS = [
    {"name": "Ananya Shah", "email": "ananya.host@bu.edu", "university": "BU"},
    {"name": "Marcus Cole", "email": "marcus.cole@gmail.com", "university": "Other"},
    {"name": "Priya Menon", "email": "priya.menon@northeastern.edu", "university": "Northeastern"},
    {"name": "David Kim", "email": "david.kim@mit.edu", "university": "MIT"},
    {"name": "Sofia Ruiz", "email": "sofia.ruiz@columbia.edu", "university": "Columbia"},
]

LISTINGS_SEED = [
    dict(title="Modern 2BR Apartment Near BU Campus", listing_type="apartment", price=2450, security_deposit=2450,
         address="142 Comm Ave", city="Boston", state="MA", zip="02215", bedrooms=2, bathrooms=1,
         kitchen_type="both", gender_preference="any", nearest_university="BU", distance_from_campus=0.6,
         community_tags=["Students only", "Non-smokers"], amenities=["Washer/dryer", "AC", "WiFi", "Furnished"],
         description="Bright, fully furnished 2 bedroom apartment 0.6 miles from Boston University. In-unit washer/dryer, AC, WiFi included. Available immediately, flexible lease terms. Great for students!",
         is_urgent=False),
    dict(title="Bright 2B2B Apartment Near Harvard", listing_type="apartment", price=2850, security_deposit=2850,
         address="88 Mount Auburn St", city="Cambridge", state="MA", zip="02138", bedrooms=2, bathrooms=2,
         kitchen_type="non_veg_ok", gender_preference="any", nearest_university="Harvard", distance_from_campus=1.2,
         community_tags=["Working professionals", "Quiet household"], amenities=["Dishwasher", "Elevator", "Gym", "Parking"],
         description="Sunlit 2 bed 2 bath apartment steps from Harvard Yard. Renovated kitchen, in-unit dishwasher, building gym and secure parking.",
         is_urgent=False),
    dict(title="Cozy Room in Shared Apt Near Tufts", listing_type="room", price=1250, security_deposit=1250,
         address="21 College Ave", city="Somerville", state="MA", zip="02144", bedrooms=1, bathrooms=1,
         kitchen_type="veg_only", gender_preference="female", nearest_university="Tufts", distance_from_campus=1.5,
         community_tags=["Vegetarian kitchen", "Quiet household", "Students only"], amenities=["WiFi", "Furnished", "Storage"],
         description="Private furnished room in a shared 3BR apartment near Tufts. Vegetarian kitchen only, quiet household, ideal for grad students.",
         is_urgent=False),
    dict(title="Luxury 1B1B Near MIT", listing_type="apartment", price=2650, security_deposit=2650,
         address="350 Third St", city="Cambridge", state="MA", zip="02142", bedrooms=1, bathrooms=1,
         kitchen_type="both", gender_preference="any", nearest_university="MIT", distance_from_campus=0.8,
         community_tags=["Working professionals", "Non-smokers"], amenities=["Rooftop", "Pool", "Gym", "Furnished", "Elevator"],
         description="Luxury high-rise 1 bedroom near MIT/Kendall Sq with rooftop deck, pool, and full gym access. Fully furnished, move-in ready.",
         is_urgent=False),
    dict(title="URGENT: Studio Lease Takeover in Allston", listing_type="lease_takeover", price=1450, security_deposit=0,
         address="77 Brighton Ave", city="Allston", state="MA", zip="02134", bedrooms=0, bathrooms=1,
         kitchen_type="non_veg_ok", gender_preference="any", nearest_university="BU", distance_from_campus=1.1,
         community_tags=["Students only", "Party friendly"], amenities=["WiFi", "AC", "Furnished"],
         description="Must sublease ASAP - moving abroad next month! Studio near BU/Harvard Ave. No broker fee, current furniture included.",
         is_urgent=True),
    dict(title="Sunny Studio in Jersey City", listing_type="studio", price=1750, security_deposit=1750,
         address="200 Greene St", city="Jersey City", state="NJ", zip="07302", bedrooms=0, bathrooms=1,
         kitchen_type="both", gender_preference="any", nearest_university="Columbia", distance_from_campus=6.5,
         community_tags=["Working professionals", "Non-smokers"], amenities=["Elevator", "Gym", "Parking", "WiFi"],
         description="Modern studio in Jersey City with PATH access to NYC/Columbia in ~25 min. Building has gym and parking.",
         is_urgent=False),
    dict(title="Shared Room Sublet Near NYU", listing_type="sublet", price=1100, security_deposit=1100,
         address="14 Washington Pl", city="New York", state="NY", zip="10003", bedrooms=1, bathrooms=1,
         kitchen_type="veg_only", gender_preference="female", nearest_university="NYU", distance_from_campus=0.3,
         community_tags=["Vegetarian kitchen", "LGBTQ+ friendly", "Students only"], amenities=["WiFi", "Furnished"],
         description="Summer sublet - shared room 3 min walk from NYU Washington Sq campus. Veg-friendly kitchen, LGBTQ+ friendly household.",
         is_urgent=False),
    dict(title="Spacious Room in House Share, Somerville", listing_type="room", price=950, security_deposit=950,
         address="55 Powder House Blvd", city="Somerville", state="MA", zip="02144", bedrooms=1, bathrooms=1,
         kitchen_type="non_veg_ok", gender_preference="any", nearest_university="Tufts", distance_from_campus=0.9,
         community_tags=["Party friendly", "Non-smokers"], amenities=["Garden", "Parking", "WiFi"],
         description="Room in a friendly 4-person house share near Tufts. Backyard garden, driveway parking, easy-going roommates.",
         is_urgent=False),
    dict(title="Modern Studio Near Northeastern", listing_type="studio", price=1850, security_deposit=1850,
         address="360 Huntington Ave", city="Boston", state="MA", zip="02115", bedrooms=0, bathrooms=1,
         kitchen_type="both", gender_preference="any", nearest_university="Northeastern", distance_from_campus=0.4,
         community_tags=["Students only", "Quiet household"], amenities=["AC", "WiFi", "Furnished", "Elevator"],
         description="Brand new studio steps from Northeastern's main campus. Modern finishes, AC, elevator building.",
         is_urgent=False),
    dict(title="URGENT: 1BR Lease Takeover in Fenway", listing_type="lease_takeover", price=2200, security_deposit=0,
         address="90 Peterborough St", city="Boston", state="MA", zip="02215", bedrooms=1, bathrooms=1,
         kitchen_type="non_veg_ok", gender_preference="any", nearest_university="Northeastern", distance_from_campus=1.0,
         community_tags=["Working professionals"], amenities=["WiFi", "AC", "Balcony"],
         description="Need to break my lease - relocating for work. 1BR in Fenway near Northeastern, great natural light, balcony.",
         is_urgent=True),
    dict(title="Budget Room in Allston", listing_type="room", price=750, security_deposit=750,
         address="120 Harvard Ave", city="Allston", state="MA", zip="02134", bedrooms=1, bathrooms=1,
         kitchen_type="both", gender_preference="male", nearest_university="BU", distance_from_campus=1.8,
         community_tags=["Students only", "Party friendly"], amenities=["WiFi"],
         description="Affordable room in a lively student house near Harvard Ave. Walking distance to BU shuttle, bars, and cafes.",
         is_urgent=False),
    dict(title="Renovated 2BR Duplex, Somerville", listing_type="apartment", price=2350, security_deposit=2350,
         address="33 Davis Sq", city="Somerville", state="MA", zip="02144", bedrooms=2, bathrooms=1.5,
         kitchen_type="both", gender_preference="couple", nearest_university="Tufts", distance_from_campus=1.3,
         community_tags=["Quiet household", "Non-smokers"], amenities=["Washer/dryer", "Dishwasher", "Fireplace", "Garden"],
         description="Fully renovated duplex near Davis Sq red line, minutes from Tufts. Working fireplace and private garden.",
         is_urgent=False),
    dict(title="Sublet Room Near Harvard Sq", listing_type="sublet", price=1350, security_deposit=1350,
         address="10 JFK St", city="Cambridge", state="MA", zip="02138", bedrooms=1, bathrooms=1,
         kitchen_type="veg_only", gender_preference="any", nearest_university="Harvard", distance_from_campus=0.2,
         community_tags=["South Indian", "Vegetarian kitchen", "Students only"], amenities=["WiFi", "Furnished"],
         description="Fall semester sublet, 2 min from Harvard Sq T stop. Vegetarian kitchen, quiet studious household.",
         is_urgent=False),
    dict(title="Modern Loft in Jersey City", listing_type="apartment", price=2100, security_deposit=2100,
         address="65 Bay St", city="Jersey City", state="NJ", zip="07302", bedrooms=1, bathrooms=1,
         kitchen_type="non_veg_ok", gender_preference="any", nearest_university="Columbia", distance_from_campus=7.2,
         community_tags=["Working professionals", "Non-smokers"], amenities=["Elevator", "Gym", "Rooftop", "Pet-Friendly"],
         description="Industrial-style loft with exposed brick, 10 min PATH ride to Manhattan/Columbia. Pet-friendly building with rooftop lounge.",
         is_urgent=False),
    dict(title="Cozy 1BR Near Columbia", listing_type="apartment", price=2850, security_deposit=2850,
         address="601 W 110th St", city="New York", state="NY", zip="10025", bedrooms=1, bathrooms=1,
         kitchen_type="both", gender_preference="any", nearest_university="Columbia", distance_from_campus=0.5,
         community_tags=["Bengali", "Quiet household", "Students only"], amenities=["Elevator", "Laundry".replace("Laundry", "Washer/dryer"), "WiFi"],
         description="Pre-war 1 bedroom half a mile from Columbia's Morningside campus. High ceilings, elevator building, laundry in basement.",
         is_urgent=False),
]

ROOMMATE_PROFILES_SEED = [
    dict(name="Priya Patel", email="priya.patel@northeastern.edu", university="Northeastern", budget_min=1200, budget_max=1600,
         community_background="Gujarati", diet="vegetarian", sleep_schedule="early_bird", cleanliness=4,
         study_habits="Quiet studier, library most nights", gender_preference="female",
         about_me="I love cooking, keep things tidy, go to bed early, and study a lot in the library."),
    dict(name="Rahul Iyer", email="rahul.iyer@mit.edu", university="MIT", budget_min=1300, budget_max=1800,
         community_background="South Indian", diet="vegetarian", sleep_schedule="night_owl", cleanliness=3,
         study_habits="Group study sessions, likes background music", gender_preference="any",
         about_me="CS grad student, into badminton and cooking South Indian food on weekends."),
    dict(name="Wei Chen", email="wei.chen@bu.edu", university="BU", budget_min=1000, budget_max=1400,
         community_background="Chinese", diet="non_vegetarian", sleep_schedule="early_bird", cleanliness=5,
         study_habits="Quiet studier, very organized", gender_preference="any",
         about_me="Neat freak, early riser, enjoy hiking and reading on weekends."),
    dict(name="Meera Nair", email="meera.nair@harvard.edu", university="Harvard", budget_min=1500, budget_max=2000,
         community_background="South Indian", diet="vegetarian", sleep_schedule="early_bird", cleanliness=4,
         study_habits="Quiet studier, prefers structured routine", gender_preference="female",
         about_me="Law student, love yoga, tidy shared spaces, and hosting small dinner parties."),
    dict(name="Jake Miller", email="jake.miller@tufts.edu", university="Tufts", budget_min=900, budget_max=1300,
         community_background="None", diet="non_vegetarian", sleep_schedule="night_owl", cleanliness=2,
         study_habits="Group study, music while working", gender_preference="any",
         about_me="Easygoing, into basketball and gaming, don't mind a lived-in space."),
]


async def _seeded_already():
    return await db.users.find_one({"email": "demo@northeastern.edu"}) is not None


async def _create_user(name, email, password, university, is_admin=False):
    existing = await db.users.find_one({"email": email})
    if existing:
        return existing
    verified = is_edu_email(email)
    user = {
        "id": str(uuid.uuid4()),
        "name": name,
        "email": email,
        "password_hash": hash_password(password),
        "university": university,
        "is_student_verified": verified,
        "verification_status": "verified" if verified else "unverified",
        "is_admin": is_admin,
        "is_banned": False,
        "avatar_url": random.choice(AVATAR_IMAGES),
        "bio": "",
        "referral_code": str(uuid.uuid4())[:8].upper(),
        "wallet_balance": 0,
        "created_at": _now(),
    }
    await db.users.insert_one(user)
    return user


async def seed_database(force=False):
    if force:
        await _wipe_all()
    elif await _seeded_already():
        return {"status": "already_seeded"}

    demo = await _create_user("Ananya Shah", "demo@northeastern.edu", "Demo2026!", "Northeastern")
    admin = await _create_user("Roamly Admin", "admin@roamly.com", "Roamly2026!", "Other", is_admin=True)

    host_users = []
    for h in SEED_HOSTS:
        u = await _create_user(h["name"], h["email"], "Roamly2026!", h["university"])
        host_users.append(u)

    # 13 listings owned by seed hosts, 2 owned by demo user (for My Listings demo)
    owners_cycle = host_users + host_users + host_users  # enough to cover 13
    listing_ids = []
    for idx, item in enumerate(LISTINGS_SEED):
        existing = await db.listings.find_one({"title": item["title"]})
        if existing:
            listing_ids.append(existing["id"])
            continue
        owner = demo if idx in (0, 8) else owners_cycle[idx % len(host_users)]
        photos = random.sample(LIVING_ROOM_IMAGES, 2) + random.sample(BEDROOM_IMAGES, 1)
        if item["listing_type"] in ("studio", "apartment"):
            photos += random.sample(KITCHEN_IMAGES, 1)
        listing = {
            "id": str(uuid.uuid4()),
            "owner_id": owner["id"],
            "owner_name": owner["name"],
            **item,
            "photos": photos,
            "available_from": (datetime.now(timezone.utc) + timedelta(days=random.randint(1, 30))).strftime("%Y-%m-%d"),
            "available_to": (datetime.now(timezone.utc) + timedelta(days=random.randint(200, 365))).strftime("%Y-%m-%d"),
            "status": "active",
            "created_at": _now() - timedelta(days=random.randint(0, 20)),
        }
        ai_result = await generate_trust_score(listing)
        listing["trust_score"] = ai_result.get("trust_score", 78)
        listing["trust_reasons"] = ai_result.get("reasons", [])
        listing["verified_landlord"] = ai_result.get("verified_landlord", True)
        listing["images_authentic"] = ai_result.get("images_authentic", True)
        listing["rent_matches_market"] = ai_result.get("rent_matches_market", True)
        listing["address_verified"] = ai_result.get("address_verified", True)
        listing["ai_match_score"] = random.choice([92, 94, 95, 96, 90, 93, 88, 97])
        await db.listings.insert_one(listing)
        listing_ids.append(listing["id"])

    # 5 roommate profiles from separate seed student users
    for p in ROOMMATE_PROFILES_SEED:
        u = await _create_user(p["name"], p["email"], "Roamly2026!", p["university"])
        existing_profile = await db.roommate_profiles.find_one({"user_id": u["id"]})
        if existing_profile:
            continue
        profile = {
            "id": str(uuid.uuid4()),
            "user_id": u["id"],
            "name": p["name"],
            "avatar_url": u["avatar_url"],
            "university": p["university"],
            "arrival_date": (datetime.now(timezone.utc) + timedelta(days=30)).strftime("%Y-%m-%d"),
            "budget_min": p["budget_min"], "budget_max": p["budget_max"],
            "community_background": p["community_background"], "diet": p["diet"],
            "sleep_schedule": p["sleep_schedule"], "cleanliness": p["cleanliness"],
            "study_habits": p["study_habits"], "gender_preference": p["gender_preference"],
            "about_me": p["about_me"],
            "created_at": _now(),
        }
        await db.roommate_profiles.insert_one(profile)

    # seed a couple of reports for admin queue
    if not await db.reports.find_one({}):
        for i, host in enumerate(host_users[:2]):
            await db.reports.insert_one({
                "id": str(uuid.uuid4()),
                "reported_user_id": host["id"],
                "reported_user_name": host["name"],
                "reporter_id": demo["id"],
                "reason": "Listing photos didn't match the actual unit" if i == 0 else "Slow to respond, seemed suspicious pricing",
                "status": "pending",
                "created_at": _now() - timedelta(days=i + 1),
            })

    # seed a couple of verification requests
    if not await db.verification_requests.find_one({}):
        for host in host_users[2:4]:
            await db.verification_requests.insert_one({
                "id": str(uuid.uuid4()),
                "user_id": host["id"],
                "user_name": host["name"],
                "user_email": host["email"],
                "document_type": "Government ID",
                "status": "pending",
                "created_at": _now(),
            })

    # activity feed
    if not await db.activity_log.find_one({}):
        events = [
            "New listing posted: Modern 2BR Apartment Near BU Campus",
            "Demo user demo@northeastern.edu signed up",
            "AI Scam Shield flagged 0 listings on initial scan",
            "5 roommate profiles seeded for matching demo",
        ]
        for e in events:
            await db.activity_log.insert_one({"id": str(uuid.uuid4()), "description": e, "created_at": _now()})

    return {"status": "seeded", "listings": len(listing_ids)}


async def _wipe_all():
    for coll in ["users", "listings", "saved", "message_threads", "messages", "tours", "roommate_profiles",
                 "reviews", "reports", "verification_requests", "activity_log", "lease_analyses", "compatibility_cache"]:
        await db[coll].delete_many({})


async def log_activity(description: str):
    await db.activity_log.insert_one({"id": str(uuid.uuid4()), "description": description, "created_at": _now()})
