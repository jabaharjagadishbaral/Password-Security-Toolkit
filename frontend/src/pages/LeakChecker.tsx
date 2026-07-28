import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, ShieldAlert, Loader2, Lock } from "lucide-react";
import { PageHeader, Panel } from "../components/atoms";
import ScanInput from "../components/ScanInput";
import { sha1Hex } from "../lib/sha1";
import { api } from "../lib/api";

type Status = "idle" | "checking" | "safe" | "compromised" | "error";

export default function LeakChecker() {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [timesLeaked, setTimesLeaked] = useState<number | null>(null);

  async function handleCheck() {
    if (!password) return;
    setStatus("checking");
    try {
      const fullHash = await sha1Hex(password);
      const prefix = fullHash.slice(0, 5);
      const suffix = fullHash.slice(5);
      const { suffixes } = await api.hibpCheck(prefix);
      const match = suffixes.find((s) => s.suffix === suffix);
      if (match) {
        setTimesLeaked(match.count);
        setStatus("compromised");
      } else {
        setTimesLeaked(0);
        setStatus("safe");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-8 py-10">
      <PageHeader
        eyebrow="Module 04"
        title="Leak Checker"
        description="Checks your password against Have I Been Pwned using the k-Anonymity model."
      />

      <Panel className="mb-6 flex items-start gap-3 border-emerald/20 bg-emerald/5">
        <Lock size={18} className="mt-0.5 shrink-0 text-emerald" />
        <div className="text-sm text-muted">
          <p className="font-semibold text-ink">Privacy notice</p>
          <p className="mt-1">
            Your password is hashed with SHA-1 <span className="text-ink">entirely in your browser</span>. Only the
            first 5 characters of that hash are ever transmitted — to our backend, which forwards just that prefix to
            HIBP's public range API. Neither this server nor HIBP ever receives your full password or full hash.
          </p>
        </div>
      </Panel>

      <Panel className="mb-6">
        <ScanInput value={password} onChange={(v) => { setPassword(v); setStatus("idle"); }} scanning={status === "checking"} />
        <button onClick={handleCheck} className="btn-primary mt-4 w-full" disabled={!password || status === "checking"}>
          {status === "checking" ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
          Check for leaks
        </button>
      </Panel>

      {status === "safe" && (
        <ResultPanel
          icon={<ShieldCheck size={28} className="text-emerald" />}
          tone="emerald"
          title="Not found in known breaches"
          detail="This exact password wasn't found in the HIBP breach corpus. That doesn't guarantee it's strong — run it through the Strength Analyzer too."
        />
      )}
      {status === "compromised" && (
        <ResultPanel
          icon={<ShieldAlert size={28} className="text-danger" />}
          tone="danger"
          title="This password has been leaked"
          detail={`Seen in known breaches ${timesLeaked?.toLocaleString()} time${timesLeaked === 1 ? "" : "s"}. Stop using it anywhere, immediately.`}
        />
      )}
      {status === "error" && (
        <ResultPanel
          icon={<ShieldAlert size={28} className="text-amber" />}
          tone="amber"
          title="Couldn't reach the HIBP service"
          detail="The check failed — this can happen if the backend has no outbound network access. Try again in a moment."
        />
      )}
    </div>
  );
}

function ResultPanel({
  icon,
  title,
  detail,
  tone,
}: {
  icon: import("react").ReactNode;
  title: string;
  detail: string;
  tone: "emerald" | "danger" | "amber";
}) {
  const borderMap = { emerald: "border-emerald/30 bg-emerald/5", danger: "border-danger/30 bg-danger/5", amber: "border-amber/30 bg-amber/5" };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-panel flex items-start gap-4 p-6 ${borderMap[tone]}`}
    >
      {icon}
      <div>
        <p className="font-mono text-sm font-semibold uppercase tracking-wide text-ink">{title}</p>
        <p className="mt-1.5 text-sm text-muted">{detail}</p>
      </div>
    </motion.div>
  );
}
