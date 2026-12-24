# Requirements for the robotic-automation evaluation extension


## Software
- Windows 10/11 environment for UiPath Studio and Robot
- UiPath Studio (Community or licensed)
- UiPath Robot (attended/local demo)
- UiPath System.Activities
- UiPath Excel.Activities
- Python 3.9+ (optional, for included CSV export helper only; no pip packages)
- ORCHESTRA project installed and runnable (Node.js 20.9+ as specified in root README)

## Input data
- A valid ORCHESTRA `data/runs.json` array or a single saved-run JSON object
- Candidate profile/run fields may be missing; automation must validate and avoid inventing values
- Optional run-ID filter

## Output
- Timestamped CSV report compatible with Excel (included helper)
- UiPath Studio version should export the same fields to `.xlsx` in the completed Studio workflow
- INFO/ERROR execution logs

## Evaluation requirements addressed by the companion workflow
1. **Solution Architecture:** modular Main sequence and reusable validation, filtering, export, and logging steps.
2. **Workflow Design:** linear workflow with validation/filter branches and explicit success/failure routes.
3. **Technical Integration:** consumes ORCHESTRA persisted run data and exports a report.
4. **Exception Handling:** Try Catch Finally, validation errors, limited retries for transient I/O failures.
5. **Robustness:** input/schema checks, empty-data checks, output verification, cleanup, no silent failure.
6. **Scalability:** multiple records, configurable paths, optional filter, modular sub-workflows; database/API paging recommended for large workloads.

## Constraints and acceptance
- Do not place secrets in the JSON input or reports.
- This is a student demo automation; it is not a production unattended deployment.
- UiPath workflow implementation must be completed and run in Studio; documentation alone does not prove UiPath execution.
- Acceptance: export file exists and contains the selected candidate/run fields; negative test inputs produce a clear logged error and no misleading success status.

## Integrated project enhancement (implemented in source)
- Automation Center UI: `/automation` with saved-run selection and batch export.
- API: `POST /api/automation/export` returns a timestamped CSV download.
- CSV fields include candidate/run summary, skill gaps, job targets, interview roadmap, and quarterly roadmap.
- Export outcome logging is written to `automation/logs/export.log` at runtime.
- Main console includes an Automation navigation link.
- PostgreSQL runs endpoint now sorts newest-first.

## Added acceptance checks
- [ ] `/automation` loads saved runs.
- [ ] Export all saved runs creates a valid CSV download.
- [ ] Export a selected run only.
- [ ] Export nonexistent run returns a clear 404.
- [ ] Empty run store displays an understandable state.
- [ ] Export log records INFO and ERROR outcomes.
- [ ] Excel opens exported CSV and preserves fields.
