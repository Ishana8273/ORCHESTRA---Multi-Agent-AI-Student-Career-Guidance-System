# ORCHESTRA v5 testing checklist

Run from the `orchestra` directory.

```powershell
npm install
npm run typecheck
npm run lint
npm test
npm run build
npm run dev
```

Then submit a test student:
- Name: Aarav Sharma
- Course: MCA
- Academic year: 2nd Year
- Graduation year: 2027
- CGPA: 8.2
- Backlogs: 0
- Target role: Backend Developer
- Skills: Python, Java, SQL, HTML, CSS, JavaScript
- Projects: Student Management System; Online Bookstore

Verify:
1. The trace says `candidate "Aarav Sharma"`.
2. The plan subject says `Aarav Sharma`.
3. Resume analysis mentions both supplied project names or explicitly explains that details are insufficient; it must not say no projects were supplied.
4. The persisted run detail (`GET /api/runs/{id}`) contains `projects`, `course`, `cgpa`, and `graduationYear`.
5. Live fresher feed excludes Senior, Staff, Principal, Lead, Manager, and Director titles.
6. Interview preparation contains questions the student should answer (OOP, DSA, SQL, HTTP/REST, Git, and project walkthrough), not only questions to ask an interviewer.
7. MongoDB history shows the same candidate name and target role.

Optional integration test against a running local server:

```powershell
$env:RUN_WORKFLOW_TESTS="1"
$env:TEST_BASE_URL="http://localhost:3000"
npm run test:workflow
```

The integration test requires the configured LLM and storage services. It is opt-in and should be run only when those services are configured.
