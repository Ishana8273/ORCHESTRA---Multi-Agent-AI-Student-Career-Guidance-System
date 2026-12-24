# ORCHESTRA architecture

```mermaid
flowchart TD
  UI[Next.js Career Console] --> API[Runs API / SSE]
  API --> ORCH[Central Orchestrator]
  ORCH --> R[Resume Agent]
  R --> BB[(Shared Blackboard)]
  BB --> S[Skills Agent]
  S --> BB
  BB --> J[Job Agent]
  J --> BB
  BB --> I[Interview Agent]
  I --> BB
  BB --> PLAN[Career Development Plan]
  API --> RAG[Career Corpus Retrieval]
  API --> FEEDS[Optional Live Job Feeds]
  API --> STORE{Storage Provider}
  STORE --> M[(MongoDB - default)]
  STORE --> P[(PostgreSQL - optional)]
  STORE --> F[(Local JSON fallback)]
```

## Execution model

The four specialist agents are separate modules, coordinated sequentially by one server-side orchestrator. They are not separate processes or independently deployed services. The shared blackboard carries retrieved passages and intermediate findings between stages. The browser receives progress through Server-Sent Events.

## Persistence model

MongoDB is the default persistent store and saves a complete career run in `career_runs`: candidate input, trace, retrieved chunks, and plan (including memory facts). Repeated matching profiles can retrieve prior facts from earlier runs. PostgreSQL remains available by explicitly setting `STORAGE_PROVIDER=postgres` and `DATABASE_URL`. Local JSON is used when no configured database is selected.

## Data flow

1. Validate candidate input.
2. Retrieve relevant career corpus passages and optionally query public job feeds.
3. Retrieve matching prior-run facts.
4. Run Resume, Skills, Job, and Interview specialist agents in sequence.
5. Combine findings into the career plan.
6. Persist the run and emit the completed plan.

## Trust boundaries and limitations

The application is a single-user educational prototype. It has no authentication or per-user authorization. The corpus retriever uses term-based cosine similarity, and career readiness/skill values are heuristic indicators. Live job feeds and optional LLM providers are external dependencies.
