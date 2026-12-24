import type { Plan } from "@/lib/roles";

export default function SkillGapChart({ skills }: { skills: Plan["skills"] }) {
  return (
    <section aria-label="Skill gap visualization" className="mb-7 border border-[#1A1D19]/25 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="lbl !text-[9px] !text-[#1A1D19]/55">SKILL COVERAGE VIEW</div>
          <div className="mt-1 text-[13px]">Profile evidence vs. target priorities</div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] text-[#1A1D19]/65">
          <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 bg-[#1E5B38]" /> Listed in profile (not tested)</span>
          <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 bg-[#B3690F]" /> Target priority</span>
          <span className="w-full text-[9px]">Indicative values only; no practical proficiency test is performed.</span>
        </div>
      </div>
      <div className="mt-5 space-y-4">
        {skills.map((skill) => (
          <div key={skill.name}>
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <span className="text-[13px]">{skill.name}</span>
              <span className="font-mono text-[9px] text-[#1A1D19]/55">{skill.area}</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-16 font-mono text-[9px] text-[#1A1D19]/55">DECLARED</span>
                <div className="h-[6px] flex-1 bg-[#1A1D19]/10">
                  <div className="h-full bg-[#1E5B38]" style={{ width: skill.evidence === "declared" ? "100%" : "0%" }} />
                </div>
                <span className="w-16 text-right font-mono text-[9px]">{skill.evidence === "declared" ? "LISTED" : "NOT LISTED"}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-16 font-mono text-[9px] text-[#1A1D19]/55">TARGET</span>
                <div className="h-[6px] flex-1 bg-[#1A1D19]/10">
                  <div className="h-full bg-[#B3690F]" style={{ width: `${Math.max(0, Math.min(100, skill.need))}%` }} />
                </div>
                <span className="w-8 text-right font-mono text-[9px]">{skill.need}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
