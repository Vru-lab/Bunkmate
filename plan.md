# Roamly — Development Plan (plan.md)

## 1) Objectives
- Deliver a production-ready Roamly web app (MongoDB + FastAPI + React) with real auth, real database persistence, and real Claude AI features.
- Prove all 5 AI use-cases work reliably with `emergentintegrations` + `EMERGENT_LLM_KEY` + `claude-sonnet-4-5-20250929` before building the full app.
- Implement all required user flows: browse listings, view listing details + safety report, create listings (AI parser), roommate match (AI scoring), lease analyzer (AI), messaging, saved, tours, settings, and admin.

## 2) Implementation Steps

### Phase 1 — Core AI POC (isolation; do not proceed until green)
**Goal:** One Python script validates all 5 AI use-cases end-to-end with real prompts + JSON parsing.

**Build**
- Add `/app/backend/.env`: `EMERGENT_LLM_KEY=...` and load with `python-dotenv`.
- Create `backend/scripts/ai_poc.py` that:
  1) Trust score JSON (0-100 + reasons)
  2) Lease analysis JSON (red flags, clause explanations, market comparison)
  3) Roommate compatibility JSON (% + 5-dimension breakdown)
  4) Listing parser JSON (WhatsApp text → structured fields)
  5) Assistant chat (multi-turn using stored history in script)
- Use `LlmChat(...).with_model("anthropic","claude-sonnet-4-5-20250929")`.
- For structured tasks: `send_message()` with strict JSON-only instruction and `json.loads()` validation + retry-on-parse-fail.
- For assistant: `send_message()` with conversation history concatenated in prompt (MVP simplification).

**Web best-practice check (lightweight)**
- Quick websearch: Anthropic “JSON output reliability” + “retry strategy” patterns; incorporate minimal guardrails (schema hints + max tokens + retries).

**Exit criteria**
- Script prints 5 “PASS” checks and saves sample outputs to `backend/scripts/poc_outputs/*.json`.

**User stories (Phase 1)**
1. As a developer, I can run one script that confirms Claude responds with valid JSON for each structured AI task.
2. As a developer, I can see clear reasons behind a trust score so I can debug prompt quality.
3. As a developer, I can parse a WhatsApp-style listing text into form-ready structured fields.
4. As a developer, I can generate a roommate compatibility score and 5-dimension breakdown for a radar chart.
5. As a developer, I can ask the assistant 2 turns of questions and get consistent, context-aware answers.

---

### Phase 2 — V1 App Development (MVP: core marketplace + AI, minimal auth)
**Goal:** Working app shell + core flows with seeded data; auth deferred unless required for core UX.

**Backend (FastAPI + MongoDB)**
- Data models + collections: users, listings, saved, messages (threads+items), tours, roommate_profiles, reviews, reports, admin_actions.
- Seed script: demo user + admin user, 15 listings (with images), 5 roommate profiles; pre-calc trust scores.
- Core APIs:
  - Listings: create/read/update/delete, browse search + filters, save/unsave, my listings.
  - AI endpoints (wired to Phase 1 prompts): trust-score generation, listing parser, roommate compatibility, lease analysis, assistant chat.
  - Messages: threads list + send message + polling since_ts.
  - Tours: request/accept/decline/cancel.
- Images: seed listings use real URLs (via `image_selector_tool`); user uploads stored as base64 strings in MongoDB.

**Frontend (React)**
- Global layout: sidebar (dark purple #1a1035), main content, right AI panel on Home + Listing.
- Pages (MVP completeness, no placeholders):
  - Home: hero + search + tabs + top picks + assistant panel + roommate teaser + universities + lease teaser + refer card + footer stats.
  - Browse: filters + cards + save heart + optional “map-like” sidebar with price pins (static pins derived from listings, no external maps).
  - Listing detail: gallery grid + amenities/tags/prefs + reviews + sticky safety/report + tour request + message host + quick AI prompts.
  - Post listing: full form + AI parser autofill + photo upload (max 6) + redirect to new listing.
  - Roommate match: profile form + top 3 matches + radar chart + connect opens message thread.
  - Lease analyzer: PDF upload (extract text server-side) OR paste text + results + lease Q&A chat.
  - Messages: threads + chat + 30s polling.
  - Saved, Tours, My Listings, Settings.

**Phase-end testing**
- Run 1 end-to-end testing pass with `testing_agent_v3` on core flows.

**User stories (Phase 2)**
1. As a user, I can browse listings with filters and save favorites to compare later.
2. As a user, I can open a listing and see an AI Safety Report with clear checks before contacting the host.
3. As a user, I can paste a WhatsApp listing description and get a fully filled listing form in one click.
4. As a user, I can create my roommate profile and see top 3 AI-matched roommates with a compatibility breakdown.
5. As a user, I can message a host or a roommate match and see the conversation update via polling.

---

### Phase 3 — Authentication + Protected Routes + Admin
**Goal:** Add real JWT auth and admin capabilities after V1 flows are stable.

**Auth**
- Signup/login with JWT; protected routes redirect to login.
- .edu email auto-detection → verified student badge (green).
- University dropdown per spec.
- Pre-seeded demo login: `demo@northeastern.edu / Demo2026!`.

**Admin (/admin)**
- Admin login: `admin@roamly.com / Roamly2026!`.
- Admin-only sidebar link visible for admin.
- Scam Shield: list listings + Claude fraud score + approve/flag/remove.
- ID verification queue (approve/reject placeholder records).
- Reported users + ban workflow (banning flags listings).
- Stats + activity feed + reset demo data.
- External link to `https://roamly-control.emergent.host`.

**Phase-end testing**
- `testing_agent_v3`: auth flows + permissions + admin workflows.

**User stories (Phase 3)**
1. As a new user, I can sign up, log in, and stay logged in securely via JWT.
2. As a student with a .edu email, I automatically appear verified with a green badge.
3. As a user, I’m redirected to login when trying to access protected pages.
4. As an admin, I can review listings with AI fraud scores and remove unsafe listings.
5. As an admin, I can reset demo data to restore the platform to a known-good state.

---

### Phase 4 — Polish, Performance, QA Hardening
- UI polish to match design spec (Fraunces headings, hover animations, consistent badges).
- Reliability: retries/timeouts for AI calls; caching AI results per listing/profile/lease hash.
- Messaging UX: auto-scroll, Enter-to-send, unread badges.
- File handling: PDF extraction robustness + size limits.
- Final end-to-end + regression testing with `testing_agent_v3`.

**User stories (Phase 4)**
1. As a user, I get clear loading/error states for every AI action so I’m never stuck.
2. As a user, I can upload a lease PDF and get results consistently without timeouts.
3. As a user, unread message counts update reliably so I never miss a reply.
4. As a user, listing photos always display correctly and uploads respect the 6-photo limit.
5. As a user, the app feels fast and consistent across mobile and desktop.

## 3) Next Actions
1. Implement Phase 1 `backend/scripts/ai_poc.py` and iterate until all 5 outputs validate as strict JSON.
2. Save POC prompts + sample outputs as the canonical contract for Phase 2 API endpoints.
3. Start Phase 2 build: DB schemas + seed data + core listing/browse/detail + AI endpoints.

## 4) Success Criteria
- Phase 1: One script produces valid JSON for 4 structured AI tasks + coherent assistant responses across 2 turns.
- Phase 2: Users can browse, view details, post listing (AI parser), run roommate match, lease analyzer, and message; all persisted in MongoDB.
- Phase 3: JWT auth works; demo user and admin flows work; admin can approve/flag/remove listings.
- Phase 4: `testing_agent_v3` passes end-to-end checks with no broken pages or “coming soon” sections.
