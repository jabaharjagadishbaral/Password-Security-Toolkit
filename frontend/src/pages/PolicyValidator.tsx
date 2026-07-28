import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";
import { PageHeader, Panel } from "../components/atoms";
import ScanInput from "../components/ScanInput";

export default function PolicyValidator() {
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [minLength, setMinLength] = useState(12);
  const [requireUpper, setRequireUpper] = useState(true);
  const [requireLower, setRequireLower] = useState(true);
  const [requireNumbers, setRequireNumbers] = useState(true);
  const [requireSymbols, setRequireSymbols] = useState(true);
  const [result, setResult] = useState<{ compliant: boolean; violations: string[] } | null>(null);

  useEffect(() => {
    if (!password) {
      setResult(null);
      return;
    }
    const t = setTimeout(() => {
      import("../lib/api").then(({ api }) =>
        api
          .policyValidate(
            password,
            {
              min_length: minLength,
              require_upper: requireUpper,
              require_lower: requireLower,
              require_numbers: requireNumbers,
              require_symbols: requireSymbols,
            },
            username
          )
          .then(setResult)
      );
    }, 180);
    return () => clearTimeout(t);
  }, [password, username, minLength, requireUpper, requireLower, requireNumbers, requireSymbols]);

  return (
    <div className="mx-auto max-w-4xl px-8 py-10">
      <PageHeader
        eyebrow="Module 05"
        title="Password Policy Validator"
        description="Check a password against a configurable organizational policy — the kind an IT team would enforce at signup."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel>
          <h3 className="mb-4 font-mono text-sm font-semibold uppercase tracking-wider text-ink">Policy rules</h3>
          <div className="mb-4">
            <div className="mb-1.5 flex justify-between text-xs text-muted">
              <span>Minimum length</span>
              <span className="font-mono text-ink">{minLength}</span>
            </div>
            <input type="range" min={6} max={32} value={minLength} onChange={(e) => setMinLength(Number(e.target.value))} className="w-full accent-cyan" />
          </div>
          <div className="space-y-2">
            <RuleToggle label="Require uppercase" checked={requireUpper} onChange={setRequireUpper} />
            <RuleToggle label="Require lowercase" checked={requireLower} onChange={setRequireLower} />
            <RuleToggle label="Require numbers" checked={requireNumbers} onChange={setRequireNumbers} />
            <RuleToggle label="Require symbols" checked={requireSymbols} onChange={setRequireSymbols} />
          </div>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username (optional — checks it isn't reused in the password)"
            className="input-field mt-4 font-sans text-sm"
          />
        </Panel>

        <Panel>
          <h3 className="mb-4 font-mono text-sm font-semibold uppercase tracking-wider text-ink">Test password</h3>
          <ScanInput value={password} onChange={setPassword} />

          {result && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5">
              <div className={`mb-3 flex items-center gap-2 rounded-xl border p-3 ${result.compliant ? "border-emerald/30 bg-emerald/5 text-emerald" : "border-danger/30 bg-danger/5 text-danger"}`}>
                {result.compliant ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                <span className="font-mono text-sm font-semibold uppercase tracking-wide">
                  {result.compliant ? "Policy compliant" : "Not compliant"}
                </span>
              </div>
              {result.violations.length > 0 && (
                <ul className="space-y-1.5">
                  {result.violations.map((v, i) => (
                    <li key={i} className="flex gap-2 text-sm text-muted">
                      <span className="text-danger">✕</span> {v}
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}
        </Panel>
      </div>
    </div>
  );
}

function RuleToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-sm text-muted transition-colors hover:text-ink">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-emerald" />
    </label>
  );
}
