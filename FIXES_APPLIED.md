# ORCHESTRA v5 — student workflow fixes

## Fixes in this revision
- Candidate name now starts blank instead of submitting the literal placeholder `Your name`.
- Frontend validation rejects the placeholder and requires a real student name.
- `/api/runs` validates the student name and retains the complete student intake object, including course, specialization, academic year, graduation year, CGPA, backlogs, projects, certifications, placement stage, and preferred work mode.
- Student academic and project data now remains available in the persisted run input and is passed directly to the specialist agents.
- Added student/fresher-specific retrieval passages to the four-collection corpus.
- Updated fresher interview instructions to generate questions the student should answer, not questions to ask an employer.
- Live job feed requests now include entry-level intent for student runs, and fresher feed ranking excludes senior/lead/management roles and only retains explicitly entry-level titles.
- Expanded the opt-in workflow integration test to verify student fields survive persistence and retrieval.

## Important verification
This ZIP was source-reviewed and patched, but a production build has not been executed in this environment because project dependencies are not installed here. Run the commands in `TESTING_REPORT.md` locally before the ESE demo.

## MongoDB note
The API persists the full `CandidateInput` in the run record. The normalized candidate table currently stores only its legacy core columns; the complete student profile is retained in the run JSON document.


## v5.1 hotfix
- Fixed the student-specific RAG corpus entries being placed outside the CORPUS array, which caused TypeScript parser errors in src/lib/rag.ts.
- The student corpus entries now load as part of the four-collection retrieval corpus.
- API smoke tests require the Next.js server to be running at localhost:3000 (or TEST_BASE_URL); start it with `npm run dev` in a separate terminal before `npm test`.
\n\n## v5.2 MongoDB TypeScript fix\n- Narrowed the Mongoose `findOne().lean()` result to the stored-run document shape before reading fields.\n- This addresses the TypeScript union error reported in `getLocalRun`.\n- Re-run `npm run typecheck` and share any remaining diagnostics; this patch has not been validated by a local dependency-backed build here.\n