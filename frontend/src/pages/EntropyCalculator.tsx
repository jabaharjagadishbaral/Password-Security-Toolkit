import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PageHeader, Panel } from "../components/atoms";
import ScanInput from "../components/ScanInput";
import { api, AnalysisResult } from "../lib/api";

export default function EntropyCalculator() {
  const [password, setPassword] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    if (!password) return setResult(null);
    const t = setTimeout(() => api.analyze(password).then(setResult), 180);
    return () => clearTimeout(t);
  }, [password]);

  const maxBits = 140;
  const pct = result ? Math.min(100, (result.keyspace_entropy / maxBits) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl px-8 py-10">
      <PageHeader
        eyebrow="Module 06"
        title="Entropy Calculator"
        description="Entropy measures how unpredictable a password is, in bits — each extra bit doubles the number of guesses an attacker needs."
      />

      <Panel className="mb-6">
        <ScanInput value={password} onChange={setPassword} />
      </Panel>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Panel>
          <h3 className="mb-3 font-mono text-sm font-semibold uppercase tracking-wider text-ink">
            Keyspace entropy
          </h3>
          <p className="mb-4 text-xs text-muted">
            Assumes a uniform random draw across the character types actually present — the metric that matters
            for brute-force resistance.
          </p>
          <div className="relative h-4 w-full overflow-hidden rounded-full bg-white/5">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan to-emerald"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-ink">
            {result ? result.keyspace_entropy : "—"} <span className="text-sm text-muted">bits</span>
          </p>
        </Panel>

        <Panel>
          <h3 className="mb-3 font-mono text-sm font-semibold uppercase tracking-wider text-ink">
            Shannon entropy
          </h3>
          <p className="mb-4 text-xs text-muted">
            Based on the actual character distribution observed in this specific password — lower if characters
            repeat a lot.
          </p>
          <p className="font-mono text-3xl font-bold text-ink">
            {result ? result.shannon_entropy : "—"} <span className="text-sm text-muted">bits</span>
          </p>
        </Panel>

        <Panel className="md:col-span-2">
          <h3 className="mb-3 font-mono text-sm font-semibold uppercase tracking-wider text-ink">
            Why entropy matters
          </h3>
          <div className="grid grid-cols-1 gap-4 text-sm text-muted md:grid-cols-3">
            <div>
              <p className="mb-1 font-mono text-ink">28 bits</p>
              <p>Cracked in seconds by an offline attacker with commodity GPU hardware.</p>
            </div>
            <div>
              <p className="mb-1 font-mono text-ink">60 bits</p>
              <p>Resists casual attacks, but a dedicated attacker with a hash-cracking rig can still land it.</p>
            </div>
            <div>
              <p className="mb-1 font-mono text-ink">100+ bits</p>
              <p>Effectively immune to brute force with current and near-future hardware.</p>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
