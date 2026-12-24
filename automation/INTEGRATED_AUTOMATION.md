# Integrated Automation Module

## Added to ORCHESTRA
- `/automation` page: UI for selecting one saved run or batch exporting reports.
- `POST /api/automation/export`: validates the run selection, reads local JSON persistence or PostgreSQL, and returns an Excel-compatible CSV with candidate, plan, skills, job, interview and quarterly-roadmap fields.
- `automation/logs/export.log`: INFO and ERROR entries for export operations (created on first export).
- Runs API ordering updated to newest-first in PostgreSQL mode.

## Demonstration
1. Start ORCHESTRA with `npm run dev`.
2. Generate a saved plan.
3. Navigate to `http://localhost:3000/automation`.
4. Choose a run or `All saved runs`.
5. Export and open the downloaded CSV in Excel.
6. Demonstrate negative cases: no runs, invalid/nonexistent run ID (API), and persistence errors.

## Limitations
This web integration is not a substitute for the required UiPath Studio robot workflow. Build and execute the UiPath workflow separately in Studio to demonstrate Studio activities and Robot execution.

## Console navigation
The main ORCHESTRA header now includes an **Automation** link next to Runs. It opens the integrated report-export page.
