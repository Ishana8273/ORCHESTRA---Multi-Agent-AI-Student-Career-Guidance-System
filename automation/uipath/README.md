# UiPath integration

This folder contains the UiPath Studio project `OrchestraReportBot` (`project.json` and `Main.xaml`). The workflow calls `POST /api/automation/export`, validates the CSV response, writes an XLSX report and reads it back to verify row and column counts. The workflow has not been executed in UiPath Studio as part of this integration.
