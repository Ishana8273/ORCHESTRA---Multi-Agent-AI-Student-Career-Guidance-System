# ORCHESTRA — Multi-Agent Career Guidance System

## Abstract

Choosing a next career step can require a person to interpret their experience, identify skill gaps, compare target roles, and prepare for interviews at the same time. ORCHESTRA is a web-based career-guidance prototype that organizes these tasks into a coordinated, four-agent workflow. A user supplies a career profile and target role; the resume, skills, job, and interview agents then work in sequence, sharing retrieved evidence and intermediate findings through a common blackboard. A bundled text corpus provides offline retrieval context, while optional language-model providers can produce agent narratives and optional public job feeds can supply current postings. The application streams the workflow to the browser and assembles the results into a printable career development plan. Run history is persisted to PostgreSQL, MongoDB, or a local JSON file depending on configuration. The system is intended as an educational decision-support prototype: its readiness score and recommendations are indicative, should be checked against the user's actual experience, and are not guarantees of employment or professional advice.

**Keywords:** multi-agent systems, career guidance, retrieval-augmented generation, shared blackboard, skill-gap analysis, decision support.

## Problem statement

Career planning information is often distributed across resumes, job descriptions, competency frameworks, and interview preparation materials. Reviewing those sources independently can make it difficult to turn a broad career goal into a coherent set of next steps. This project demonstrates how a staged, evidence-informed software workflow can bring those perspectives together and present a traceable, personalized plan.

## Aim and objectives

**Aim:** Build an interactive decision-support application that demonstrates coordinated specialist agents for career planning.

**Objectives**

1. Collect a candidate profile, target role, experience, skills, and career focus.
2. Retrieve relevant passages from a bundled career corpus.
3. Coordinate four specialist agents over a shared blackboard and stream their trace to the UI.
4. Identify competency gaps and suggest concrete development actions.
5. Rank role targets using available corpus evidence and, when reachable, live public job feeds.
6. Produce resume rewrite examples, an interview preparation ladder, and a quarterly development roadmap.
7. Save, browse, and reload previous plans using PostgreSQL or local-file persistence.

## System architecture

```text
Candidate intake (Next.js UI)
          |
          v
Runs API (Server-Sent Events)
          |
          v
Orchestrator and shared blackboard
   |          |          |          |
Resume     Skills       Job     Interview
 agent      agent       agent      agent
   \          |          |          /
    +-- bundled career corpus (RAG) --+
    +-- optional public job feeds -----+
    +-- optional LLM provider ---------+
          |
          v
Career plan + run trace + persisted history
          |
          +-- MongoDB (default persistent store)
          +-- PostgreSQL (only with STORAGE_PROVIDER=postgres)
          +-- data/runs.json (local fallback)
```

The agents run as coordinated steps in the server application; the architecture is a multi-agent workflow, not four independently deployed services. Retrieval uses the bundled text corpus and bag-of-terms cosine scoring; it does not require an external vector database. LLM calls and public job feeds are optional integrations and may be unavailable due to configuration, network, or provider limits. The deterministic local reasoning path keeps a demo usable without an API key.

This repository is a local, single-user educational prototype. It has no authentication, tenant isolation, document-upload pipeline, or general-purpose chat endpoint, and should not be exposed as a multi-user production service. Database selection defaults to MongoDB, supports PostgreSQL when explicitly selected, and falls back to local JSON when no database is configured. MongoDB run history is shared by the configured database instance.

## Main modules

| Module | Responsibility |
|---|---|
| Candidate intake | Captures profile and target-role information. |
| Resume agent | Reviews achievement bullets and proposes clearer, impact-oriented rewrites. |
| Skills agent | Compares declared experience with target-role competencies and suggests practice actions. |
| Job agent | Ranks role examples from retrieved specifications and optional live postings. |
| Interview agent | Produces a staged interview-preparation ladder. |
| Orchestrator / blackboard | Runs agents in order, shares intermediate facts, and emits an auditable trace. |
| Retrieval corpus | Supplies career, skills, role, and interview passages for offline retrieval. |
| Career Q&A | Searches question-relevant corpus passages, current profile notes, and matching candidate saved runs; displays sources and avoids answering when no evidence overlaps. |
| Career plan | Combines readiness summary, resume examples, skill gaps, role targets, preparation ladder, and quarterly roadmap. |
| Run history | Lists and reloads previous analyses from PostgreSQL, MongoDB, or local JSON storage. |

## Methodology and workflow

1. **Profile intake:** Validate the target role and declared skill stack, then normalize the candidate inputs.
2. **Context retrieval:** Search the bundled corpus for passages relevant to the profile and career goal. If network feeds are reachable, rank their postings alongside the corpus examples.
3. **Sequential agent analysis:** The resume agent reviews evidence quality; the skills agent uses the findings to prioritize gaps; the job agent compares candidate context with role requirements; and the interview agent assembles preparation activities.
4. **Shared memory:** Each stage can write findings and citations to the shared run context. Earlier runs can contribute relevant facts to later runs.
5. **Plan generation:** The server combines the specialist outputs into one career development plan and streams progress to the browser using Server-Sent Events.
6. **Persistence and review:** Save the run, show it in history, and allow the user to reopen or print the plan.
7. **Question answering:** Ask a career question alongside the plan workflow. Search ranks the question against corpus text and matching candidate history; a configured model can synthesize only cited evidence, while local mode displays the retrieved excerpts.

## Technology

- Next.js App Router, React, and TypeScript
- Tailwind CSS and Framer Motion
- Drizzle ORM and PostgreSQL (optional)
- Mongoose and MongoDB (default persistent store; PostgreSQL is an optional alternative)
- Local JSON run-history fallback when no database provider is configured
- Bundled TypeScript retrieval corpus and bag-of-terms cosine similarity (no embeddings or vector database)
- Optional OpenAI-compatible, Anthropic, or Gemini model providers
- Optional keyless public job APIs

## Evaluation and limitations

The application can be evaluated by entering different candidate profiles and comparing the resulting agent trace, retrieved corpus passages, estimated skill gaps, role examples, preparation ladder, and persisted history. Retrieval returns only passages with a positive term-overlap score; sparse queries can return no evidence. The UI distinguishes live public postings from illustrative role archetypes. Readiness and match values are heuristic indicators, not validated assessments or hiring probabilities. Resume rewrites are editable templates with placeholders; replace them only with outcomes and measurements the candidate can verify. Live feeds require internet access; external model reasoning requires a provider key. The bundled corpus is small and should be expanded and evaluated before making claims about broad coverage or recommendation quality. Users should verify recommendations independently and avoid submitting sensitive personal information to external providers.

## Run locally

Requirements: Node.js 20.9 or newer.

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No API key or database is required for the local demo. Storage defaults to MongoDB. Set `STORAGE_PROVIDER=postgres` and `DATABASE_URL` to select PostgreSQL; set `STORAGE_PROVIDER=local-file` to force local JSON. If no database is configured, saved runs are stored in `data/runs.json`.

For PostgreSQL, copy `.env.example` to `.env`, set `DATABASE_URL` to a database you control, then run the included initial migration:

```powershell
Copy-Item .env.example .env
npm run db:migrate
npm run dev
```

The initial migration is for a new/empty schema. If a database already contains project tables or data, inspect its schema and migration state before applying it; do not reset or drop existing data.

### MongoDB setup

1. Install and start MongoDB locally, or create a MongoDB Atlas cluster.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI` to your connection string. For local MongoDB, use `mongodb://127.0.0.1:27017/orchestra`.
4. Run `npm install` so the MongoDB/Mongoose dependency is installed, then start the app with `npm run dev`.
5. Open `/api/health`; it should report `{ "ok": true, "storage": "mongodb" }`.

MongoDB is the default when `STORAGE_PROVIDER` is omitted or set to `mongodb`. It stores complete career runs and their reusable memory facts in the `career_runs` collection. PostgreSQL is selected only when `STORAGE_PROVIDER=postgres` and `DATABASE_URL` are both set. Existing PostgreSQL tables and local JSON files are not automatically migrated; choose one backend for a fresh demonstration or implement a deliberate data migration before switching.

Optional environment variables:

- `STORAGE_PROVIDER` — `mongodb` (default), `postgres`, or `local-file`.
- `DATABASE_URL` — optional PostgreSQL connection string; used only with `STORAGE_PROVIDER=postgres`.
- `MONGODB_URI` — MongoDB connection string, for example `mongodb://127.0.0.1:27017/orchestra` or a MongoDB Atlas URI. Used when storage provider is `mongodb`.
- `OPENAI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY`, or `GEMINI_API_KEY` — enable an external reasoning provider. If multiple keys are set, provider selection follows the order in `src/lib/llm.ts`.
- Provider-specific model variables are documented in `src/lib/llm.ts`.

## API contract

These are the implemented application routes; they do not require authentication in this single-user demo.

| Method and path | Request | Success response / behavior | Dependencies |
|---|---|---|---|
| `GET /api/health` | None | `{ ok, storage }`; returns `503` when the configured database is unreachable. | PostgreSQL, MongoDB, or local file |
| `GET /api/runs` | None | `{ runs: [...] }`, newest 24 saved summaries. | PostgreSQL, MongoDB, or local JSON |
| `POST /api/runs` | Candidate JSON: name, currentRole, targetRole, years, stack, focus, notes | Server-Sent Events: engine, feed, step, chunk, then plan; validation failures use `400`/`413`, run failures emit an error event. | Bundled corpus, optional feeds/model, and configured persistence |
| `GET /api/runs/{id}` | Saved run ID | Stored input, trace, retrieved chunks, and plan; `404` if absent. | PostgreSQL, MongoDB, or local JSON |
| `GET /api/jobs?q=...&limit=...` | Search query, optional limit (1–20) | `{ query, live, fetchedAt, sources, jobs }`. | Public job feeds / network |
| `POST /api/ask` | `{ question, candidate }` with the current candidate profile | `{ answer, sources, mode, priorRunsSearched }`; `400`/`413` on invalid/oversized input. | Bundled corpus, matching saved runs; optional model provider |

There are no registration/login, file ingestion, document deletion, or conversation-history endpoints in this project; those chatbot-specific features are outside its existing career-guidance scope.

Career Q&A searches saved history by exact case-insensitive candidate name, current role, and target role. This is a convenience for the single-user local demo, **not an authorization boundary**. Local no-key mode returns relevant source excerpts rather than model-written synthesis. With a configured model, the response is prompted to cite retrieved sources, but citations and recommendations still require user verification; bag-of-terms matching can miss paraphrases or rank incomplete context.

## Validation commands

```powershell
npm run typecheck
npm run lint
npm run build
```

API smoke tests are included, plus an opt-in end-to-end workflow test. Start the application in one terminal, then run `npm test` in another. To exercise all four agents, persistence, run reload, and repeated-profile memory retrieval against a disposable development database, set `RUN_WORKFLOW_TESTS=1` before running the workflow test (see `TESTING_REPORT.md`). These tests are integration checks, not a complete measure of recommendation quality. A successful build alone does not verify external feeds or third-party providers.

## Suggested presentation outline

1. Introduce the career-planning problem and project objectives.
2. Show the candidate intake and explain the shared-blackboard workflow.
3. Run a sample profile and follow the four agent trace.
4. Review the retrieved evidence and generated career plan.
5. Demonstrate saved-run history and explain the configured PostgreSQL/MongoDB/local persistence option.
6. Discuss limitations, responsible use, and future evaluation work.

## Deployment constraints

Do not deploy this version as a public multi-user service without adding authentication, per-user history isolation, rate limits, privacy controls, and an appropriate data-retention policy. The local JSON store is intended for a single local instance and is not safe for multiple application processes sharing a filesystem. PostgreSQL and MongoDB modes share run history within the configured database. Optional model providers receive candidate profile text, so obtain consent and avoid sending sensitive personal data.


## Student-focused workflow (ESE edition)

ORCHESTRA is designed for college students across BCA, MCA, B.Tech, BBA and other degree programmes who are preparing for IT/software internships and placements. The intake captures course, specialization, academic year, expected graduation, optional CGPA/percentage, active backlogs, declared technical skills, projects, certifications/internships, placement stage, preferred work mode and career objective.

The four specialist perspectives are presented as: Student Profile (academic profile, projects and resume readiness), Skill Gap (role-aligned learning priorities), Placements (internship/fresher opportunity matching) and Interview Prep (technical and HR preparation). The existing orchestrator, shared blackboard, retrieval corpus, streamed trace and persistence architecture are retained.

Academic information is passed to the workflow as candidate context. A CGPA or backlog value is user-provided and is not independently verified. Placement eligibility must be checked against each employer's current official criteria; the system must not imply guaranteed eligibility or placement. The current intake does not perform binary resume upload/parsing; students can describe projects and certifications in the form.


### India-focused placement feeds

Live recommendations are filtered to India locations or remote roles. To enable India-specific Adzuna listings, create Adzuna API credentials and set `ADZUNA_APP_ID` and `ADZUNA_APP_KEY` in `.env`. Without these credentials, the app can only show India/remote matches returned by the configured public feeds; it must not label international location-only vacancies as Indian openings. Job-feed coverage is not exhaustive, and each employer's current eligibility criteria should be checked on the official posting.

The report includes a transparent heuristic student-profile evaluation covering CGPA/percentage when supplied, active backlogs, project descriptions and placement-preparation stage. It is a guidance indicator, not a validated assessment or hiring probability.


## UiPath automation

Open `automation/uipath/OrchestraReportBot/project.json` in UiPath Studio. The `/automation` page provides manual CSV export; `Main.xaml` validates the API export and creates an Excel report. See `automation/INTEGRATION_WITH_CURRENT_ORCHESTRA.md`.
