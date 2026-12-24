#!/usr/bin/env python3
"""Export an ORCHESTRA stored run into a readable CSV report using Python stdlib only."""
import argparse
import csv
import json
import logging
import sys
from pathlib import Path
from datetime import datetime


FIELDS = ["run_id", "created_at", "candidate_name", "current_role", "target_role", "years_experience", "career_focus", "declared_stack", "verdict_score", "verdict_tier", "resume_templates", "skill_gaps", "job_targets", "interview_roadmap", "quarterly_roadmap"]

def as_text(value):
    if value is None: return ""
    if isinstance(value, (dict, list)): return json.dumps(value, ensure_ascii=False)
    return str(value)

def pick_plan(plan):
    if not isinstance(plan, dict): return {}
    return plan

def build_row(run):
    if not isinstance(run, dict): raise ValueError("Run record is not a JSON object")
    candidate = run.get("input") or {}
    plan = pick_plan(run.get("plan"))
    verdict = plan.get("verdict") or {}
    row = {
        "run_id": run.get("id", ""),
        "created_at": run.get("createdAt", ""),
        "candidate_name": candidate.get("name", ""),
        "current_role": candidate.get("currentRole", ""),
        "target_role": candidate.get("targetRole", ""),
        "years_experience": candidate.get("years", ""),
        "career_focus": candidate.get("focus", ""),
        "declared_stack": candidate.get("stack", ""),
        "verdict_score": verdict.get("score", ""),
        "verdict_tier": verdict.get("tier", ""),
        "resume_templates": plan.get("resume", []),
        "skill_gaps": plan.get("skills", []),
        "job_targets": plan.get("jobs", []),
        "interview_roadmap": plan.get("ladder", []),
        "quarterly_roadmap": plan.get("quarters", []),
    }
    return {k: as_text(v) for k, v in row.items()}

def main():
    parser = argparse.ArgumentParser(description="Export ORCHESTRA run JSON to CSV for Excel/UiPath processing.")
    parser.add_argument("input", nargs="?", default="data/runs.json", help="Path to runs.json or a single run JSON")
    parser.add_argument("--run-id", help="Optional run ID to export only")
    parser.add_argument("--output", default="reports", help="Output folder (default: reports)")
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    source = Path(args.input).expanduser().resolve()
    outdir = Path(args.output).expanduser().resolve()
    try:
        if not source.exists(): raise FileNotFoundError(f"Input JSON file not found: {source}")
        with source.open("r", encoding="utf-8") as f: payload = json.load(f)
        runs = payload if isinstance(payload, list) else [payload]
        if args.run_id:
            runs = [r for r in runs if isinstance(r, dict) and r.get("id") == args.run_id]
            if not runs: raise ValueError(f"No run found with ID {args.run_id}")
        if not runs: raise ValueError("No run records found in input JSON")
        rows = [build_row(run) for run in runs]
        outdir.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        outpath = outdir / f"orchestra-career-report-{stamp}.csv"
        with outpath.open("w", newline="", encoding="utf-8-sig") as f:
            writer = csv.DictWriter(f, fieldnames=FIELDS, extrasaction="ignore")
            writer.writeheader(); writer.writerows(rows)
        logging.info("Export complete: %s (%d record(s))", outpath, len(rows))
        return 0
    except (OSError, json.JSONDecodeError, ValueError, TypeError) as exc:
        logging.error("Export failed: %s", exc)
        return 1

if __name__ == "__main__":
    sys.exit(main())
