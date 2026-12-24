# ORCHESTRA robotic-automation rubric: gap analysis and integrated changes

This extension adds a web-based automation/reporting capability to ORCHESTRA. It is designed to help demonstrate the rubric, but it does **not** replace a real UiPath Studio workflow or prove Robot execution.

## Rubric mapping

| Criterion | Existing ORCHESTRA | Added integration | Remaining evidence/gap |
|---|---|---|---|
| UiPath Solution Architecture | Next.js API, agents, RAG, blackboard | Separate `/automation` feature and export API | Build actual UiPath Main.xaml and reusable workflows in Studio; show Robot execution |
| Workflow Design | Agent workflow, validation and SSE events | Load saved runs → select/filter → validate → export/download | Capture UiPath workflow sequence and branching screenshots |
| Technical Implementation & Integration | AI, job feeds, persistence, APIs | CSV export consumes saved runs from local JSON or PostgreSQL | Demonstrate UiPath activities or API integration inside Studio |
| Exception Handling | Request validation, API error handling, stream handling | Invalid body, no-run/no-match response, export errors and file log | Studio Try/Catch/Finally, tested transient retry behavior |
| Robustness | Type checking, build, local persistence and DB option | Empty state, filtered run selection, no-cache API, export validation, log outcomes | Execute negative tests and record screenshots/output |
| Scalability | Modular agents and optional database | Batch CSV export; PostgreSQL query capped at 500 records | Large-scale queue, paging, concurrent-load test; not required for student demo unless asked |

## New feature

- Main console navigation link to `/automation`.
- Automation Center page loads recent saved run summaries.
- Export one selected run or a batch of saved runs.
- `POST /api/automation/export` returns a CSV with candidate profile, verdict, skill gaps, job targets, interview roadmap, and quarterly roadmap.
- Export outcomes are logged to `automation/logs/export.log` at runtime.
- Runs API PostgreSQL mode orders newest records first.


## How to test after installing dependencies

1. `npm ci`
2. `npm run typecheck`
3. `npm run build`
4. `npm run dev`
5. Generate at least one ORCHESTRA run.
6. Open `/automation` and export all runs.
7. Select a single run and export it.
8. Call `POST /api/automation/export` with a nonexistent `runId`; expect HTTP 404.
9. Check `automation/logs/export.log` for INFO/ERROR records.
10. Build and run the corresponding UiPath workflow in Studio separately.

