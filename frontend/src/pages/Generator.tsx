import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, RefreshCw, Check, Sparkles } from "lucide-react";
import { PageHeader, Panel } from "../components/atoms";
import RadarGauge from "../components/RadarGauge";
import { api, AnalysisResult } from "../lib/api";
import { useActivityStore } from "../lib/store";

type Mode = "random" | "pronounceable" | "passphrase";

export default function Generator() {
  const [mode, setMode] = useState<Mode>("random");
  const [length, setLength] = useState(18);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(false);
  const [wordCount, setWordCount] = useState(5);

  const [password, setPassword] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [loading, setLoading] = useState(false);
  const addEvent = useActivityStore((s) => s.addEvent);

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await api.generate({
        mode,
        length,
        use_upper: useUpper,
        use_lower: useLower,
        use_numbers: useNumbers,
        use_symbols: useSymbols,
        avoid_ambiguous: avoidAmbiguous,
        word_count: wordCount,
      });
      setPassword(res.password);
      setAnalysis(res.analysis);
      addEvent({ source: "generator", score: res.analysis.score, label: res.analysis.label });
      if (res.analysis.score >= 85) {
        setCelebrate(true);
        setTimeout(() => setCelebrate(false), 1400);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    // Clear the clipboard automatically after 30s to reduce shoulder/clipboard-sniffing exposure.
    setTimeout(() => {
      navigator.clipboard.readText().then((cur) => {
        if (cur === password) navigator.clipboard.writeText("");
      }).catch(() => {});
    }, 30000);
  }

  return (
    <div className="mx-auto max-w-5xl px-8 py-10">
      <PageHeader
        eyebrow="Module 02"
        title="Secure Password Generator"
        description="Generated with Python's secrets CSPRNG (OS-backed) — never Math.random or plain random. Clipboard auto-clears 30 seconds after copy."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <div className="mb-5 flex gap-2">
            {(["random", "pronounceable", "passphrase"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 rounded-xl border px-3 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                  mode === m
                    ? "border-cyan/40 bg-cyan/10 text-cyan"
                    : "border-white/10 bg-white/[0.02] text-muted hover:text-ink"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {mode !== "passphrase" ? (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex justify-between text-xs text-muted">
                  <span>Length</span>
                  <span className="font-mono text-ink">{length}</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={64}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full accent-cyan"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Toggle label="Uppercase A-Z" checked={useUpper} onChange={setUseUpper} />
                <Toggle label="Lowercase a-z" checked={useLower} onChange={setUseLower} />
                <Toggle label="Numbers 0-9" checked={useNumbers} onChange={setUseNumbers} />
                <Toggle label="Symbols !@#$" checked={useSymbols} onChange={setUseSymbols} />
                {mode === "random" && (
                  <Toggle label="Avoid ambiguous (Il1O0)" checked={avoidAmbiguous} onChange={setAvoidAmbiguous} />
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-1.5 flex justify-between text-xs text-muted">
                <span>Word count</span>
                <span className="font-mono text-ink">{wordCount}</span>
              </div>
              <input
                type="range"
                min={3}
                max={10}
                value={wordCount}
                onChange={(e) => setWordCount(Number(e.target.value))}
                className="w-full accent-cyan"
              />
              <p className="mt-2 text-xs text-muted">
                Diceware-style passphrase — long, memorable, and high-entropy without needing symbols.
              </p>
            </div>
          )}

          <button onClick={handleGenerate} className="btn-primary mt-6 w-full" disabled={loading}>
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {password ? "Regenerate" : "Generate password"}
          </button>
        </Panel>

        <Panel className="relative flex flex-col items-center justify-center gap-5 lg:col-span-2">
          {celebrate && <Confetti />}
          {password ? (
            <>
              <div className="w-full rounded-xl border border-white/10 bg-surface2/80 p-4">
                <p className="break-all text-center font-mono text-lg font-semibold text-ink">{password}</p>
              </div>
              <button onClick={handleCopy} className="btn-ghost w-full">
                {copied ? <Check size={16} className="text-emerald" /> : <Copy size={16} />}
                {copied ? "Copied" : "Copy to clipboard"}
              </button>
              {analysis && <RadarGauge score={analysis.score} label={analysis.label} />}
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-10 text-center text-muted">
              <Sparkles size={22} className="text-cyan/60" />
              <p className="text-sm">Configure your options and generate a password.</p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-sm text-muted transition-colors hover:text-ink">
      <span>{label}</span>
      <span
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors ${checked ? "bg-emerald/80" : "bg-white/10"}`}
      >
        <motion.span
          layout
          className="absolute top-0.5 h-4 w-4 rounded-full bg-white"
          style={{ left: checked ? "18px" : "2px" }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </span>
    </label>
  );
}

function Confetti() {
  const pieces = Array.from({ length: 24 });
  const colors = ["#12E19F", "#33C7FF", "#FFB454"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      {pieces.map((_, i) => (
        <motion.span
          key={i}
          initial={{ y: -10, x: `${Math.random() * 100}%`, opacity: 1, rotate: 0 }}
          animate={{ y: "120%", opacity: 0, rotate: 360 }}
          transition={{ duration: 1.1 + Math.random() * 0.6, ease: "easeIn" }}
          className="absolute h-2 w-2 rounded-sm"
          style={{ backgroundColor: colors[i % colors.length] }}
        />
      ))}
    </div>
  );
}
