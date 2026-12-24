# Automation test cases
| ID | Test | Expected result |
|---|---|---|
| TC-01 | Valid run array, 2+ records | CSV created with one row per record; INFO log reports count |
| TC-02 | Valid single run JSON object | CSV created with one row |
| TC-03 | Run-ID filter matches | Only requested run exported |
| TC-04 | Run-ID filter has no match | Clear error; non-zero helper exit; no success log |
| TC-05 | Missing input file | File-not-found error logged; non-zero exit |
| TC-06 | Malformed JSON | JSON parse error logged; non-zero exit |
| TC-07 | Empty run array | Empty-input error logged; non-zero exit |
| TC-08 | Optional fields absent | Export still created; absent cells blank |
| TC-09 | Output folder absent | Folder created automatically |
| TC-10 | Multi-run data with arrays/objects | Nested values encoded as JSON text in CSV; rows remain readable |
