# ORCHESTRA UiPath/RPA companion workflow

This folder is a companion automation deliverable for the MSE-2 Robotic Automation evaluation criteria. It includes a verified Python-standard-library report export helper and a UiPath Studio implementation blueprint. **The XAML workflow is not included as a falsely claimed, ready-to-run UiPath package; build the activities in UiPath Studio using the steps below and test them in your installed version.**

## Requirements
- Windows 10/11
- UiPath Studio (Community or licensed), compatible current release
- UiPath Robot (attended/local execution for demonstration)
- UiPath System.Activities package
- UiPath Excel.Activities package (for the Studio workflow version)
- ORCHESTRA local project running at `http://localhost:3000` if demoing web access; alternatively, use the exported `data/runs.json`
- Python 3.9+ only for the included helper script; it uses standard library modules and has no pip dependencies

## Automation use case
Automatically read saved ORCHESTRA career-plan runs, validate their shape, export a candidate/run summary CSV that opens in Excel, and log success/failure. This automation does not submit job applications or make hiring decisions.

## UiPath workflow design (Main.xaml to build in Studio)
1. **Sequence – Main**: set `inFile` to the ORCHESTRA project's `data/runs.json`; set `outFolder` to `automation/reports`; set `runIdFilter` blank or a specific run ID.
2. **Try Catch**: wrap the main process. Catch `System.Exception`; log the message and write an error log. Do not swallow errors silently.
3. **Read Text File**: read the input JSON into `jsonText` (UTF-8).
4. **Deserialize JSON**: deserialize to `JArray`/`JObject` using Studio's supported JSON activities; handle both a run array and a single run object.
5. **Validation If**: verify file exists, JSON parses, at least one record exists, each selected record contains `id`, `input`, and `plan`. If invalid, log a clear reason and stop safely.
6. **Filter**: if `runIdFilter` is not empty, select only the matching record; if no match, raise a controlled business exception.
7. **Build DataTable**: columns: Run ID, Created At, Candidate, Current Role, Target Role, Experience (years), Career Focus, Declared Stack, Verdict Score, Tier, Skill Gaps, Job Targets, Interview Roadmap, Quarterly Roadmap. Convert optional arrays/objects to readable strings/JSON.
8. **Excel Process Scope / Use Excel File**: create a new workbook in the output folder; write the DataTable to a sheet named `Career Report`; create headers; autofit columns; save with a timestamped name. If Excel activity/package version differs, use the equivalent workbook activities.
9. **Logging**: write INFO logs for start, selected record count, output path and completion; write ERROR log for exceptions.
10. **Retry/recovery**: retry only transient file/Excel lock errors (up to 2 retries with a short delay); do not retry malformed JSON or missing run ID.
11. **Cleanup**: close workbook and release file handles in Finally. Never overwrite an existing report by default.
12. **Exit status**: complete successfully only after the file is written and verified to exist.

## Activity map to evaluation rubric
| Criterion | Workflow evidence |
|---|---|
| UiPath Solution Architecture | Main sequence, reusable validation/filter/export/logging steps; input and output arguments |
| Workflow Design | Read → Deserialize → Validate → Filter → Build DataTable → Export → Verify → Log |
| Technical Implementation & Integration | Reads ORCHESTRA local run JSON and produces Excel-readable report; optional web endpoint can be added using HTTP Request activities |
| Exception Handling | Try Catch Finally; controlled validation errors; transient retry; error log |
| Robustness | File/schema validation; empty-run and run-ID checks; timestamped outputs; output verification; safe cleanup |
| Scalability | Process multiple run records, filter by ID, reusable sub-workflows, configurable paths; for large datasets migrate to database/API pagination |

## Demonstration checklist
- [ ] Run ORCHESTRA and create a plan.
- [ ] Confirm the run is saved in `data/runs.json`.
- [ ] In UiPath Studio, set the input file path and output folder.
- [ ] Run the workflow and open the exported Excel/CSV report.
- [ ] Demonstrate an invalid path (controlled error).
- [ ] Demonstrate malformed JSON (controlled error).
- [ ] Demonstrate a non-existent run ID (controlled error).
- [ ] Demonstrate a multi-run export.
- [ ] Show log output and successful output-file verification.
- [ ] Explain local-file mode and optional PostgreSQL mode, plus the single-user prototype limitation.

## Python helper quick run
From the repository root, run:

```powershell
python automation/scripts/export_career_plan.py data/runs.json --output automation/reports
```

Filter one run:

```powershell
python automation/scripts/export_career_plan.py data/runs.json --run-id YOUR_RUN_ID --output automation/reports
```
The helper writes a timestamped CSV with UTF-8 BOM so Excel handles text reliably. It requires no pip installation.
