# ORCHESTRA improvements in this patch

- Added three quick-fill student test profiles (MCA software, B.Tech data analyst, BCA frontend internship) and a clear/reset action.
- Added a report section evaluating the submitted academic details, backlog count, project descriptions, and placement-preparation stage. The report explains that this is a transparent heuristic, not a validated hiring score.
- The overall heuristic indicator now combines the existing skills indicator with the profile indicator.
- Changed the dashboard clock, report stamp, history timestamps, and job-feed trace timestamp to Asia/Kolkata (IST).
- Fixed the fresher-query word-boundary regex in the job-feed ranker.
- Added optional Adzuna India API integration. Configure `ADZUNA_APP_ID` and `ADZUNA_APP_KEY` in `.env` to retrieve India-specific vacancies. Without credentials, the project cannot promise comprehensive India-local job coverage; it filters available public-feed results to India locations or remote listings.
- Live job matching now also checks posting description text and displays available posting details in the report.
- Existing saved reports without the new profile-evaluation field remain viewable and show a note to regenerate them.

## Verification status

TypeScript/TSX syntax parsing completed with zero syntax diagnostics. A full dependency-backed typecheck, lint, production build, live-feed test, database test, and browser workflow test could not be completed in this environment. Run the project's validation commands locally before replacing your working copy.
