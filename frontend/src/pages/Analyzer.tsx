import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, CheckCircle2, Lightbulb } from "lucide-react";
import { PageHeader, Panel, SeverityBadge } from "../components/atoms";
import ScanInput from "../components/ScanInput";
import RadarGauge from "../components/RadarGauge";
import { api, AnalysisResult } from "../lib/api";
import { useActivityStore } from "../lib/store";

const ATTACK_LABELS: Record<string, string> = {
  online_throttled: "Online, rate-limited",
  online_unthrottled: "Online, unthrottled",
  offline_slow_hash: "Offline (bcrypt/Argon2)",
  offline_fast_hash: "Offline (unsalted MD5/SHA1)",
};

export default function Analyzer() {
  const [password, setPassword] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const addEvent = useActivityStore((s) => s.addEvent);

  useEffect(() => {
    if (!password) {
      setResult(null);
      return;
    }
    setLoading(true);
    const t = setTimeout(() => {
      api
        .analyze(password)
        .then((r) => {
          setResult(r);
          addEvent({ source: "analyzer", score: r.score, label: r.label });
        })
        .catch(() => setResult(null))
        .finally(() => setLoading(false));
    }, 180);
    return () => clearTimeout(t);
  }, [password]);

  return (
    <div className="mx-auto max-w-5xl px-8 py-10">
      <PageHeader
        eyebrow="Module 01"
        title="Password Strength Analyzer"
        description="Live, offline analysis of length, character variety, entropy, and known-weak patterns. Nothing you type here is sent anywhere — analysis runs against your local API instance only."
      />

      <Panel className="mb-6">
        <ScanInput value={password} onChange={setPassword} scanning={loading} />
      </Panel>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={password}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            <Panel className="flex flex-col items-center justify-center md:col-span-1">
              <RadarGauge score={result.score} label={result.label} />
              <div className="mt-4 grid w-full grid-cols-2 gap-2 text-center">
                <div>
                  <p className="font-mono text-lg font-bold text-ink">{result.length}</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Length</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-bold text-ink">{result.keyspace_entropy}</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Bits entropy</p>
                </div>
              </div>
            </Panel>

            <Panel className="md:col-span-2">
              <div className="mb-4 flex items-center gap-2">
                <Clock size={16} className="text-cyan" />
                <h3 className="font-mono text-sm font-semibold uppercase tracking-wider text-ink">
                  Estimated crack time
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(result.crack_times).map(([key, val]) => (
                  <div key={key} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <p className="text-[11px] text-muted">{ATTACK_LABELS[key] || key}</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-ink">{val}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {Object.entries(result.char_classes).map(([cls, present]) => (
                  <span
                    key={cls}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                      present ? "border-emerald/40 bg-emerald/10 text-emerald" : "border-white/10 bg-white/5 text-muted/50"
                    }`}
                  >
                    {present ? <CheckCircle2 size={10} className="mr-1 inline" /> : null}
                    {cls}
                  </span>
                ))}
              </div>
            </Panel>

            <Panel className="md:col-span-3">
              <h3 className="mb-3 font-mono text-sm font-semibold uppercase tracking-wider text-ink">
                Pattern findings
              </h3>
              {result.findings.length === 0 ? (
                <p className="text-sm text-muted">No risky patterns detected.</p>
              ) : (
                <div className="space-y-2">
                  {result.findings.map((f, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] p-3"
                    >
                      <span className="text-sm text-ink/90">{f.detail}</span>
                      <SeverityBadge severity={f.severity} />
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel className="md:col-span-3">
              <div className="mb-3 flex items-center gap-2">
                <Lightbulb size={16} className="text-amber" />
                <h3 className="font-mono text-sm font-semibold uppercase tracking-wider text-ink">
                  Recommendations
                </h3>
              </div>
              <ul className="space-y-1.5">
                {result.suggestions.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-muted">
                    <span className="text-emerald">›</span> {s}
                  </li>
                ))}
              </ul>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>

      {!password && (
        <Panel className="flex flex-col items-center justify-center py-16 text-center text-muted">
          <p className="font-mono text-sm">Awaiting input…</p>
          <p className="mt-1 text-xs">Start typing above to see a live security readout.</p>
        </Panel>
      )}
    </div>
  );
}
