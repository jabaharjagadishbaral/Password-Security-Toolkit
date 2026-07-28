import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import {
  ShieldCheck, Gauge, KeyRound, RadioTower, ClipboardList,
  BarChart3, Binary, ShieldAlert,
} from "lucide-react";
import { motion } from "framer-motion";

const NAV = [
  { to: "/", label: "Overview", icon: Gauge, end: true },
  { to: "/analyzer", label: "Strength Analyzer", icon: ShieldCheck },
  { to: "/generator", label: "Generator", icon: KeyRound },
  { to: "/leak-checker", label: "Leak Checker", icon: RadioTower },
  { to: "/policy", label: "Policy Validator", icon: ClipboardList },
  { to: "/audit", label: "Bulk Audit", icon: BarChart3 },
  { to: "/entropy", label: "Entropy Calculator", icon: Binary },
];

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-white/5 bg-surface/40 backdrop-blur-xl">
        <div className="flex items-center gap-2.5 px-6 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan to-emerald shadow-glow">
            <ShieldAlert size={18} className="text-void" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-mono text-sm font-bold tracking-wide text-ink">CIPHER/HEALTH</div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Security Toolkit</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition-colors ${
                  isActive ? "text-ink" : "text-muted hover:text-ink"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-xl border border-cyan/30 bg-white/5"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Icon size={17} className="relative z-10" />
                  <span className="relative z-10 text-sm">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mx-3 mb-6 rounded-xl border border-white/5 bg-white/[0.03] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-emerald">Local-first</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Passwords are analyzed in memory only. Nothing is logged or stored, and leak
            checks never transmit more than a 5-character hash prefix.
          </p>
        </div>
      </aside>

      <main className="relative flex-1">{children}</main>
    </div>
  );
}
