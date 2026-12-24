# Integration with the supplied ORCHESTRA source

This integration was applied on top of the uploaded `ORCHESTRA-corrected-profile-jobs-report(1).zip`. Existing agents, profile/job/report logic, database schema, dashboard and existing routes were retained. The only existing-dashboard change is an Automation navigation link.

Added: `src/app/api/automation/export/route.ts` exports up to 500 saved runs from PostgreSQL, MongoDB or local-file storage as CSV; `src/app/automation/page.tsx` provides manual CSV export; `automation/` contains the supplied UiPath Studio project and companion materials.

The UiPath default URL is `http://localhost:3000`; set `ORCHESTRA_BASE_URL` to the actual Next.js URL if a different port is used.

Verified: archive contents retained, XAML parses as well-formed XML, and export route is written against this source's run schema and storage helpers. Not verified: npm typecheck/lint/build, live database export, or execution in UiPath Studio.
