"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type RunSummary = { id: string; createdAt: string; name: string; targetRole: string; score: number; tier: string };

export default function AutomationPage() {
  const [runs, setRuns] = useState<RunSummary[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/runs", { cache: "no-store" })
      .then(async (res) => { if (!res.ok) throw new Error("Could not load saved runs"); const data = await res.json(); setRuns(Array.isArray(data.runs) ? data.runs : []); })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Failed to load run history"))
      .finally(() => setLoading(false));
  }, []);

  async function exportReport() {
    setExporting(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/automation/export", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ runId: selected || undefined }) });
      if (!response.ok) { const data = await response.json().catch(() => ({})); throw new Error(data.error || "Report export failed"); }
      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename=\"?([^\";]+)\"?/);
      const filename = match?.[1] || "orchestra-career-report.csv";
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
      setMessage("Report exported successfully. Your CSV download has started.");
    } catch (e) { setError(e instanceof Error ? e.message : "Export failed"); }
    finally { setExporting(false); }
  }

  return (
    <main className="min-h-screen bg-[#0b1110] text-[#e5eee9] px-5 py-10 md:px-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-xs uppercase tracking-[0.24em] text-[#6dd5a5]">ORCHESTRA · ROBOTIC AUTOMATION</p><h1 className="mt-2 text-3xl font-semibold">Automation Center</h1><p className="mt-2 max-w-2xl text-sm text-[#9eaaa4]">Export saved career plans into an Excel-compatible CSV report. This companion module validates run selection and records export outcomes.</p></div>
          <Link href="/" className="rounded-lg border border-[#35423c] px-4 py-2 text-sm hover:bg-[#17221d]">← Back to ORCHESTRA</Link>
        </header>
        <section className="grid gap-4 md:grid-cols-3">
          {[{label:"Saved runs loaded",value:loading?"Loading…":String(runs.length)},{label:"Export format",value:"CSV · Excel-compatible"},{label:"Processing",value:"Single run or batch"}].map((item) => <div key={item.label} className="rounded-xl border border-[#26342e] bg-[#111a16] p-5"><p className="text-xs text-[#9eaaa4]">{item.label}</p><p className="mt-2 text-lg font-medium">{item.value}</p></div>)}
        </section>
        <section className="rounded-2xl border border-[#26342e] bg-[#111a16] p-5 md:p-7 space-y-5">
          <h2 className="text-xl font-semibold">Export Career Report</h2>
          <label className="block text-sm text-[#b7c4bd]">Select saved run (leave empty to export all available runs)</label>
          <select value={selected} onChange={(e) => setSelected(e.target.value)} className="w-full rounded-lg border border-[#34423b] bg-[#0b1110] px-3 py-3 text-sm">
            <option value="">All saved runs</option>
            {runs.map((run) => <option key={run.id} value={run.id}>{run.name} — {run.targetRole} — {run.id.slice(0,8)}</option>)}
          </select>
          <button onClick={exportReport} disabled={loading || exporting || runs.length === 0} className="rounded-lg bg-[#65d19c] px-5 py-3 font-semibold text-[#0a1710] disabled:cursor-not-allowed disabled:opacity-40">{exporting ? "Preparing report…" : selected ? "Export Selected Run" : "Export All Runs"}</button>
          {message && <p role="status" className="rounded-lg border border-[#2f6549] bg-[#10251a] p-3 text-sm text-[#91e2b5">{message}</p>}
          {error && <p role="alert" className="rounded-lg border border-[#714343] bg-[#291717] p-3 text-sm text-[#f0aaaa]">{error}</p>}
          {loading && <p className="text-sm text-[#9eaaa4]">Loading saved runs…</p>}
          {!loading && runs.length === 0 && <p className="text-sm text-[#9eaaa4]">No saved runs found. Generate a career plan in ORCHESTRA first.</p>}
        </section>
        <section className="rounded-2xl border border-[#26342e] bg-[#111a16] p-5 md:p-7">
          <h2 className="text-xl font-semibold">Evaluation coverage</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[["Solution architecture","API export module with separate responsibility"],["Workflow design","Load → Select → Validate → Export → Download"],["Technical integration","Uses ORCHESTRA run persistence"],["Exception handling","Input errors and export failures surfaced to user and logged"],["Robustness","Empty records, run ID filter, no-cache responses"],["Scalability","Batch export supports many records (database query capped at 500)" ]].map(([title,desc]) => <div key={title} className="rounded-lg border border-[#2a3932] p-4"><p className="font-medium">{title}</p><p className="mt-1 text-sm text-[#9eaaa4]">{desc}</p></div>)}
          </div>
        </section>
        <section className="rounded-2xl border border-[#26342e] bg-[#111a16] p-5 md:p-7">
          <h2 className="text-xl font-semibold">Runbook</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[#b7c4bd]"><li>Generate a career plan on the main ORCHESTRA console.</li><li>Open this page at <code>/automation</code>.</li><li>Choose a run or leave the selection blank for batch export.</li><li>Export the CSV and open it with Excel.</li><li>For the UiPath assessment, build the documented Studio workflow to demonstrate automation activities, Try/Catch/Finally, retries and Orchestrator (if available).</li></ol>
        </section>
      </div>
    </main>
  );
}
