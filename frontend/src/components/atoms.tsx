import type { ReactNode } from "react";
import { motion } from "framer-motion";

export function PageHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-8"
    >
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-1.5 font-mono text-2xl font-bold text-ink md:text-3xl">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>}
    </motion.div>
  );
}

export function StatCard({
  label,
  value,
  accent = "cyan",
  delay = 0,
}: {
  label: string;
  value: string | number;
  accent?: "cyan" | "emerald" | "amber" | "danger";
  delay?: number;
}) {
  const accentMap = {
    cyan: "text-cyan",
    emerald: "text-emerald",
    amber: "text-amber",
    danger: "text-danger",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-panel p-5"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted">{label}</p>
      <p className={`mt-2 font-mono text-3xl font-bold ${accentMap[accent]}`}>{value}</p>
    </motion.div>
  );
}

const SEVERITY_STYLES: Record<string, string> = {
  critical: "border-danger/40 bg-danger/10 text-danger",
  high: "border-amber/40 bg-amber/10 text-amber",
  medium: "border-cyan/40 bg-cyan/10 text-cyan",
  low: "border-white/10 bg-white/5 text-muted",
};

export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span
      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
        SEVERITY_STYLES[severity] || SEVERITY_STYLES.low
      }`}
    >
      {severity}
    </span>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`glass-panel p-6 ${className}`}>{children}</div>;
}
