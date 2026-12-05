# Project rules

- Keep purpose-specific consent in the shared consent module and initialize Consent Mode before app scripts; render one global banner with a nonmodal policy-route panel so choices reach tracking on every route.

- Keep reminder windows and booking-email deduplication keys in the shared reminder rules module so both email functions agree on reminder identity.
- Interpret booking date/time in Europe/Zagreb through date-fns-tz so scheduled reminders follow local appointment time across daylight saving changes.
- Record actual completed-booking material usage through the owner-authorized atomic RPC; reconcile against historical signed transactions instead of deducting norms again, so retries and corrections keep stock accurate.
- Load returning-client suggestions only from business-scoped booking history and existing owner-authorized client lookups; parse manual contact headers in the shared returning-clients module to avoid exposing unrelated profiles or copying appointment notes.
- Keep platform pricing and company details in the shared platform-info module and render legal/contact details through SiteFooter so public, registration and signed-in views stay consistent.
- Rank service descriptions with AI Gateway embeddings and verify relevance with structured text-model output only in an authenticated edge function; never send booking or client details to the model, and derive suggested slots from live availability RPCs.
- Share exact appointment-overlap and employee/group opening-hours logic between recommendations and booking; use Europe/Zagreb time and recheck availability before booking submission.- Generate public machine-readable price lists from platform-info before dev/build so JSON, CSV and visible prices cannot drift.
- Accept contact submissions only through the submit-contact edge function with shared validation, rate-limited storage and the fixed owner template; keep submissions admin-readable only.
