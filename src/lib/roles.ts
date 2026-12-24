export type AgentId = "resume" | "skills" | "job" | "interview";

export const CAREER_FOCUSES = [
  "campus placements",
  "internship search",
  "skill development",
  "project guidance",
  "higher studies",
  "career exploration",
] as const;

export interface CandidateInput {
  name: string;
  currentRole: string;
  targetRole: string;
  years: string;
  stack: string;
  focus: string;
  notes: string;
  course?: string;
  specialization?: string;
  academicYear?: string;
  graduationYear?: string;
  cgpa?: string;
  backlogs?: string;
  projects?: string;
  certifications?: string;
  placementStage?: string;
  preferredWorkMode?: string;
}

export interface TraceStep {
  i: number;
  agent: AgentId | "orchestrator";
  phase: "retrieve" | "reason" | "handoff" | "emit";
  text: string;
  citations?: string[];
  at: number;
}

export interface Chunk {
  ref: string;
  collection: string;
  kind: AgentId;
  text: string;
  score: number;
  agent: AgentId;
}

export interface MemoryFact {
  label: string;
  value: string;
  source: string;
  score: number;
}

export interface Plan {
  headline: string;
  profileEvaluation: {
    overall: number;
    academics: number | null;
    projects: number;
    readiness: number;
    strengths: string[];
    concerns: string[];
    explanation: string;
  };
  verdict: { score: number; tier: string; summary: string };
  resume: { id: string; before: string; after: string; why: string }[];
  skills: {
    name: string;
    area: string;
    have: number;
    need: number;
    severity: "critical" | "elevated" | "watch" | "unassessed";
    evidence: "declared" | "not-declared";
    action: string;
  }[];
  jobs: {
    title: string;
    org: string;
    fit: number;
    band: string;
    why: string;
    /** present when the posting was pulled live from a public job API */
    url?: string;
    source?: string;
    location?: string;
    postedAt?: string;
    live?: boolean;
    requirements?: string;
  }[];
  ladder: { week: string; phase: string; drill: string; rep: string }[];
  quarters: { q: string; title: string; goal: string; actions: string[] }[];
  facts: MemoryFact[];
}

export interface RunPayload {
  input: CandidateInput;
  trace: TraceStep[];
  chunks: Chunk[];
  plan: Plan;
}
