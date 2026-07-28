import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, Download, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { PageHeader, Panel, StatCard } from "../components/atoms";
import { api } from "../lib/api";

const RISK_COLORS: Record<string, string> = {
  "very weak": "#FF5470",
  weak: "#FF8A5B",
  moderate: "#FFB454",
  strong: "#33C7FF",
  "very strong": "#12E19F",
};

type AuditData = Awaited<ReturnType<typeof api.bulkAudit>>;

export default function HealthAudit() {
  const [raw, setRaw] = useState("");
  const [data, setData] = useState<AuditData | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    file.text().then((text) => {
      const lines = text.split(/\r?\n/).filter(Boolean);
      setRaw(lines.join("\n"));
    });
  }

  async function runAudit() {
    const passwords = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    if (passwords.length === 0) return;
    setLoading(true);
    try {
      const result = await api.bulkAudit(passwords);
      setData(result);
    } finally {
      setLoading(false);
    }
  }

  function exportJSON() {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "password-audit-report.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportCSV() {
    if (!data) return;
    const header = "masked,score,label,is_duplicate,duplicate_count,top_finding\n";
    const rows = data.results
      .map((r) => `${r.masked},${r.score},${r.label},${r.is_duplicate},${r.duplicate_count},${r.top_finding ?? ""}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "password-audit-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const pieData = data
    ? Object.entries(data.risk_distribution).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <PageHeader
        eyebrow="Module 07"
        title="Bulk Password Audit"
        description="Paste or upload a list of passwords (one per line) to find duplicates, weak entries, and overall risk distribution — useful for auditing an exported password list before a migration."
      />

      <Panel className="mb-6">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
          }}
          className="mb-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-8 text-center transition-colors hover:border-cyan/40"
          onClick={() => fileInput.current?.click()}
        >
          <UploadCloud size={22} className="mb-2 text-cyan" />
          <p className="text-sm text-ink">Drop a .csv or .txt file, or click to browse</p>
          <p className="mt-1 text-xs text-muted">One password per line</p>
          <input
            ref={fileInput}
            type="file"
            accept=".csv,.txt"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>

        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder={"password123\nqwerty\nStr0ng&Unique9Pass\n…"}
          rows={6}
          className="input-field font-mono text-sm"
        />

        <button onClick={runAudit} className="btn-primary mt-4 w-full" disabled={!raw || loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Run audit
        </button>
      </Panel>

      {data && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard label="Analyzed" value={data.total_analyzed} accent="cyan" />
            <StatCard label="Duplicate groups" value={data.duplicate_groups} accent="amber" />
            <StatCard label="Avg. score" value={data.average_score} accent="emerald" />
            <StatCard
              label="Very weak"
              value={data.risk_distribution["very weak"] ?? 0}
              accent="danger"
            />
          </div>

          <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Panel>
              <h3 className="mb-4 font-mono text-sm font-semibold uppercase tracking-wider text-ink">
                Risk distribution
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={RISK_COLORS[entry.name]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "#0D1420", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                {pieData.map((d) => (
                  <span key={d.name} className="flex items-center gap-1.5 text-xs text-muted">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: RISK_COLORS[d.name] }} />
                    {d.name} ({d.value})
                  </span>
                ))}
              </div>
            </Panel>

            <Panel>
              <h3 className="mb-4 font-mono text-sm font-semibold uppercase tracking-wider text-ink">
                Score by entry
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.results.slice(0, 20)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="masked" tick={{ fontSize: 10, fill: "#7C8DA6" }} interval={0} angle={-30} textAnchor="end" height={50} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#7C8DA6" }} />
                  <Tooltip contentStyle={{ background: "#0D1420", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {data.results.slice(0, 20).map((r, i) => (
                      <Cell key={i} fill={RISK_COLORS[r.label]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          </div>

          <Panel>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-mono text-sm font-semibold uppercase tracking-wider text-ink">Detailed report</h3>
              <div className="flex gap-2">
                <button onClick={exportCSV} className="btn-ghost text-xs"><Download size={14} /> CSV</button>
                <button onClick={exportJSON} className="btn-ghost text-xs"><Download size={14} /> JSON</button>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto rounded-xl border border-white/5">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-surface2 font-mono text-[11px] uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-3 py-2">Entry</th>
                    <th className="px-3 py-2">Score</th>
                    <th className="px-3 py-2">Label</th>
                    <th className="px-3 py-2">Duplicate</th>
                    <th className="px-3 py-2">Top issue</th>
                  </tr>
                </thead>
                <tbody>
                  {data.results.map((r, i) => (
                    <tr key={i} className="border-t border-white/5">
                      <td className="px-3 py-2 font-mono text-ink/80">{r.masked}</td>
                      <td className="px-3 py-2 font-mono" style={{ color: RISK_COLORS[r.label] }}>{r.score}</td>
                      <td className="px-3 py-2 text-muted">{r.label}</td>
                      <td className="px-3 py-2 text-muted">{r.is_duplicate ? `×${r.duplicate_count}` : "—"}</td>
                      <td className="px-3 py-2 text-muted">{r.top_finding ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </motion.div>
      )}
    </div>
  );
}
