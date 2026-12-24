# ESE demonstration and viva guide

## Recommended 6-8 minute demonstration

1. Introduce the career-guidance problem and four specialist roles.
2. Enter a sample fresher profile targeting a junior developer role.
3. Start the council and show the Resume, Skills, Job, and Interview agent statuses.
4. Explain one handoff on the shared blackboard.
5. Open the career plan and explain the skill-gap visualization and its heuristic limitations.
6. Save the run and reopen it from history.
7. Show `/api/health` reporting MongoDB and, if using a disposable test database, show a `career_runs` record in MongoDB Compass.
8. Explain failure handling, automated tests, and known limitations.

## Viva questions

**Why multiple agents?** Different specialist modules focus on resume evidence, skill gaps, job matching, and interview preparation. The orchestrator coordinates them and combines their outputs.

**Are the agents autonomous independent services?** No. They are logically separated specialist modules executed sequentially in one server-side application.

**What is the blackboard?** A shared context structure where agents can read retrieved evidence and findings produced by earlier stages.

**What is RAG?** Retrieval-Augmented Generation: relevant passages are retrieved from a knowledge source and supplied as context to support generated recommendations.

**Why MongoDB?** Candidate profiles, traces, retrieved passages, plans, and facts are naturally stored together as a run document. MongoDB is the default store; PostgreSQL remains an alternative.

**Does the skill score prove proficiency?** No. It is a heuristic indicator based on declared information and role priorities. The application does not conduct a practical competency test.

**What are the limitations?** Term-based retrieval can miss paraphrases, public feeds can fail, model outputs need review, and the prototype lacks authentication and multi-user data isolation.


## Student-centred demonstration profile

Use a fictional college student profile for the live demonstration: MCA/BCA/B.Tech/BBA course, current academic year, expected graduation year, optional CGPA/backlog information, declared skills, one or two projects, target IT role, and placement-preparation stage. Demonstrate that the orchestrator passes academic and project context to the specialist agents. Use a fresher profile (zero years of professional experience) to verify that recommendations focus on internships, trainee, graduate and entry-level roles rather than senior positions.

Explain that academic figures and skills are self-reported inputs, not verified credentials. Employer eligibility and live vacancies must be confirmed from the original employer/job source.
