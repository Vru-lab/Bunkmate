# Bunkmate — Product Requirements (living doc)

## Problem statement (verbatim excerpt)
Rename Roamly → Bunkmate app-wide. Rebuild Home hero, add 4-card info + "Why Bunkmate is different" sections, empty-state, collapsible sidebar. Redesign Signup (password checklist + 3 verification levels) & Login with unified purple/lavender system. Clean up Browse (filters into dropdown), listing cards (pill tags on images), listing detail, Messages. Rebuild Post Listing with AI banner, description, apartment size, repeatable rooms, kitchen emojis, "Add your own" tags/amenities.

## User personas
- Verified university student (Student verified via .edu)
- ID-verified user (any age/situation; government ID; university optional)
- Unverified browser

## Implemented (2026-01-03/07-03)
- Global rename Roamly → Bunkmate (UI, sidebar footer "your friendly mate", brand, backend `bunkmate-api`, prompts)
- Home: new cityscape hero (l04fhiw4_image.png with soft gradient mask), 4-card info section, "Why Bunkmate is different" section (4 comparison cards), empty state for zero listings
- Collapsible sidebar via React state (expand/collapse via topbar toggle and inner ChevronLeft; auto sheet on mobile)
- Signup: purple/lavender full redesign, live password checklist (6+ chars / letter / number / special), 3 verification levels (Student verified / ID verified / Unverified), value panel with status cards & feature list. University now OPTIONAL when ID-verified/Unverified.
- Login: purple/lavender palette, "One verified home for everything campus." hero-style headline, feature bullets, testimonial card, demo login box removed
- Backend password validation (matches frontend), request-verification triggered for ID choice, university field now nullable
- Browse: filters moved into "Filters" popover (top row w/ Search); no left sidebar filter panel; map on right
- ListingCard: pill tags on image (type, No fee, Yours, kitchen emoji), community tag below price
- ListingDetail: "Back to Browse" link, 1-large + 3-stacked photo grid, "Schedule a Tour" (gradient) + "Message Host" buttons
- Messages: rebuilt two-column layout, purple palette, "Select a conversation" empty state
- Post Listing: centered form (max-w-3xl), AI banner, description, apartment size, repeatable "Rooms available" section, kitchen emojis (🥗/🍖/🍽️), gender preference chips, "Add your own..." for community tags & amenities, photo upload 0/6
- Backend `ListingBody` accepts `apartment_size` and `rooms`

## Bug fixes (2026-01)
- Fixed duplicate menu icon on collapsed sidebar
- Fixed duplicate 'AI Match Score 96%' card on Home hero (image already contains it)
- Made University field optional for ID-verified / Unverified signup path

## Backlog / next
- Persist collapsed state per session (currently React state resets on reload)
- ID verification file upload UI in Settings
- Roommate compatibility scoring UI polish
- Notification click-through routing

## Testing
- Backend: 12/12 pytest tests passing (`/app/backend/tests/backend_test.py`)
- Frontend: Playwright verification via testing agent — all data-testids present, all requested flows working
- Test credentials: `/app/memory/test_credentials.md`
