import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ShieldCheck, KeyRound, RadioTower, ClipboardList, BarChart3, Binary, ArrowUpRight,
} from "lucide-react";
import { PageHeader, Panel, StatCard } from "../components/atoms";
import { useActivityStore } from "../lib/store";

const MODULES = [
  { to: "/analyzer", icon: ShieldCheck, title: "Strength Analyzer", desc: "Live entropy, crack-time, and pattern analysis." },
  { to: "/generator", icon: KeyRound, title: "Generator", desc: "CSPRNG-backed random, pronounceable & passphrase modes." },
  { to: "/leak-checker", icon: RadioTower, title: "Leak Checker", desc: "HIBP k-anonymity check — password never leaves your browser." },
  { to: "/policy", icon: ClipboardList, title: "Policy Validator", desc: "Test against a configurable org password policy." },
  { to: "/audit", icon: BarChart3, title: "Bulk Audit", desc: "Analyze thousands of passwords for duplicates & weak spots." },
  { to: "/entropy", icon: Binary, title: "Entropy Calculator", desc: "Educational breakdown of what makes a password strong." },
];

export default function Dashboard() {
  const events = useActivityStore((s) => s.events);
  const avgScore = events.length
    ? Math.round(events.reduce((sum, e) => sum + e.score, 0) / events.length)
    : null;
  const weakCount = events.filter((e) => e.score < 50).length;
  const strongCount = events.filter((e) => e.score >= 70).length;

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <PageHeader
        eyebrow="Cipher/Health Console"
        title="Security Overview"
        description="A single pane for password strength, leak exposure, and policy compliance — everything runs locally, nothing is persisted."
      />

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Avg. score (session)" value={avgScore ?? "—"} accent="cyan" delay={0} />
        <StatCard label="Weak results" value={weakCount} accent="danger" delay={0.05} />
        <StatCard label="Strong results" value={strongCount} accent="emerald" delay={0.1} />
        <StatCard label="Scans this session" value={events.length} accent="amber" delay={0.15} />
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h3 className="mb-3 font-mono text-sm font-semibold uppercase tracking-wider text-ink">Modules</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {MODULES.map((m, i) => (
              <motion.div
                key={m.to}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
              >
                <Link to={m.to} className="group glass-panel block h-full p-5 transition-transform hover:-translate-y-0.5">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-white/5">
                    <m.icon size={18} className="text-cyan" />
                  </div>
                  <div className="mb-1 flex items-center gap-1.5">
                    <h4 className="font-semibold text-ink">{m.title}</h4>
                    <ArrowUpRight size={14} className="text-muted opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <p className="text-xs text-muted">{m.desc}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        <Panel>
          <h3 className="mb-4 font-mono text-sm font-semibold uppercase tracking-wider text-ink">Recent activity</h3>
          {events.length === 0 ? (
            <p className="text-sm text-muted">No activity yet this session — try the Strength Analyzer or Generator.</p>
          ) : (
            <ul className="space-y-3">
              {events.map((e) => (
                <li key={e.id} className="flex items-center justify-between border-b border-white/5 pb-2 text-sm last:border-0">
                  <span className="capitalize text-muted">{e.source}</span>
                  <span className="font-mono text-ink">{e.score}</span>
                  <span className="text-xs capitalize text-muted">{e.label}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
