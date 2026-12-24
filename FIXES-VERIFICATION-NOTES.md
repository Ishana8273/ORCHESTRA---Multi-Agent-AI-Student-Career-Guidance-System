# ORCHESTRA correction notes

## Changes in this revision
- Fixed the junior/senior title regular expressions in the live-feed ranker. The previous expressions matched literal `\\b` text instead of word boundaries, so fresher filtering could silently fail.
- Tightened the live-job location rule: physical postings must identify India; remote postings must explicitly say India is eligible. Generic worldwide remote listings are no longer presented as India opportunities.
- Prevented the overall profile indicator from treating declared-but-unassessed skills as zero demonstrated proficiency. The numeric indicator now reflects only the stated profile-evaluation inputs; skills remain unassessed until a practical test is added.
- Expanded profile evidence in the report to show the submitted course, specialization, academic year, graduation year, CGPA/percentage, backlogs, and project descriptions.
- Added a consistency guard to agent narratives so supplied project descriptions are retained in the trace and the common false claim that no projects were supplied is corrected. Project completion/ownership is still labelled unverified unless independently evidenced.

## Verification status
- TypeScript/TSX syntax transpilation: passed for changed files.
- Full `npm run typecheck`, `npm run lint`, and `npm run build`: not run because dependency installation did not complete in this environment.
- `node --test tests/*.test.mjs`: API smoke tests could not connect because no local application server was running; the workflow integration test is opt-in and was skipped.
- Live LLM, MongoDB, and external job-feed calls require the user's configured credentials/network and must be tested locally.
