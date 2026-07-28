import { motion } from "framer-motion";

function colorForScore(score: number) {
  if (score >= 85) return { ring: "#12E19F", glow: "rgba(18,225,159,0.55)" };
  if (score >= 70) return { ring: "#33C7FF", glow: "rgba(51,199,255,0.5)" };
  if (score >= 50) return { ring: "#FFB454", glow: "rgba(255,180,84,0.5)" };
  if (score >= 25) return { ring: "#FF8A5B", glow: "rgba(255,138,91,0.5)" };
  return { ring: "#FF5470", glow: "rgba(255,84,112,0.55)" };
}

export default function RadarGauge({ score, label }: { score: number; label: string }) {
  const { ring, glow } = colorForScore(score);
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex h-48 w-48 items-center justify-center">
      {/* rotating radar sweep, only visible while actively scanning */}
      <div
        className="absolute inset-2 rounded-full opacity-40"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, ${ring}55 30deg, transparent 60deg)`,
        }}
      >
        <div className="h-full w-full animate-radarSweep rounded-full" />
      </div>

      <svg width="176" height="176" className="-rotate-90">
        <circle cx="88" cy="88" r={radius} fill="none" stroke="#182541" strokeWidth="10" />
        <motion.circle
          cx="88"
          cy="88"
          r={radius}
          fill="none"
          stroke={ring}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
        />
      </svg>

      <div className="absolute flex flex-col items-center">
        <motion.span
          key={score}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-4xl font-bold text-ink"
        >
          {score}
        </motion.span>
        <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          / 100
        </span>
        <span
          className="mt-2 rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
          style={{ color: ring, backgroundColor: `${ring}1A`, border: `1px solid ${ring}55` }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
