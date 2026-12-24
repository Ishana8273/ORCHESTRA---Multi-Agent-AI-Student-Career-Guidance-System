"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, FileSpreadsheet, Workflow } from "lucide-react";

export default function AutomationPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function exportCsv() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/automation/export", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      if (!response.ok) { const data = await response.json().catch(() => ({})); throw new Error(data.error || `Export failed (${response.status})`); }
      const blob = await response.blob(); const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = "orchestra-career-plans.csv"; anchor.click(); URL.revokeObjectURL(url);
      setMessage(`CSV export ready. ${response.headers.get("X-ORCHESTRA-Export-Count") || "Saved"} run(s) included.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Export failed."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-dvh bg-rack px-5 py-8 text-alum"><div className="mx-auto max-w-3xl">
    <Link href="/" className="mb-8 inline-flex items-center gap-2 font-mono text-xs text-alumdim hover:text-phos"><ArrowLeft size={14}/> BACK TO ORCHESTRA</Link>
    <div className="mb-6 flex items-center gap-3"><Workflow className="text-phos" size={28}/><div><p className="font-mono text-[10px] tracking-[0.2em] text-phos">ROBOTIC PROCESS AUTOMATION</p><h1 className="text-2xl font-semibold">ORCHESTRA Automation</h1></div></div>
    <section className="border border-hair bg-recess p-5"><div className="mb-3 flex items-center gap-3"><FileSpreadsheet className="text-phos" size={20}/><h2 className="font-semibold">Career plan report export</h2></div>
      <p className="mb-5 text-sm leading-6 text-alumdim">Export saved student career plans as CSV. The UiPath Report Bot validates the report and creates a verified Excel workbook in Documents/ORCHESTRA-Reports.</p>
      <button type="button" onClick={exportCsv} disabled={busy} className="inline-flex items-center gap-2 border border-phos/60 bg-phosdim/30 px-4 py-2.5 font-mono text-xs tracking-wider text-phos hover:bg-phosdim disabled:opacity-50"><Download size={15}/>{busy ? "EXPORTING..." : "EXPORT CAREER PLANS"}</button>
      {message && <p role="status" className="mt-4 text-sm text-alum">{message}</p>}
    </section><p className="mt-5 text-xs leading-5 text-alumdim">UiPath Studio project: <code>automation/uipath/OrchestraReportBot/project.json</code>. Start ORCHESTRA first, then open the project in UiPath Studio and run Main.xaml.</p>
  </div></main>;
}
