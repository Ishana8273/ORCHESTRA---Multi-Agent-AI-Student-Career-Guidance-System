# ORCHESTRA Report Bot

Open project.json in UiPath Studio. With ORCHESTRA running at http://localhost:3000 and at least one saved demo plan, run Main.xaml. The bot makes a POST request with an empty JSON object to /api/automation/export to request a batch of saved plans. Use demo candidate data.

The process validates the CSV media type, required columns, and rows, then writes an XLSX workbook under Documents/ORCHESTRA-Reports. It reads the workbook back and checks the row and column counts. UiPath Output shows the verified count and file path. HTTP 429, server errors, and connection or timeout failures receive up to three total attempts. Other HTTP errors fail immediately. Catch logs failures and Finally logs completion.

For evaluation, run once with several saved demo plans and once with no saved plans. The empty-data run should show a failure message rather than a success count. The existing database export returns at most 500 records per request.

For another port, set the Windows user environment variable ORCHESTRA_BASE_URL to the Local URL printed by Next.js and restart Studio. The default is http://localhost:3000.
