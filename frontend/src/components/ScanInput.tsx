import { useState } from "react";
import { Eye, EyeOff, ScanLine } from "lucide-react";

export default function ScanInput({
  value,
  onChange,
  placeholder = "Type a password to analyze…",
  scanning = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  scanning?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-xl">
      <input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        spellCheck={false}
        autoComplete="off"
        className="input-field pr-24"
        aria-label="Password input"
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
        {scanning && <ScanLine size={16} className="animate-pulseGlow text-cyan" aria-hidden />}
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="rounded-lg p-2 text-muted transition-colors hover:bg-white/5 hover:text-ink"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {value && (
        <div
          key={value.length}
          className="pointer-events-none absolute inset-x-0 top-0 h-8 animate-scan bg-gradient-to-b from-cyan/25 to-transparent"
        />
      )}
    </div>
  );
}
