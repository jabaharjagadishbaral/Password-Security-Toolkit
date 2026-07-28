const BASE = import.meta.env.VITE_API_URL || "/api";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    throw new Error(detail?.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

export interface AnalysisResult {
  score: number;
  label: string;
  shannon_entropy: number;
  keyspace_entropy: number;
  length: number;
  char_classes: Record<string, boolean>;
  findings: { type: string; severity: string; detail: string }[];
  crack_times: Record<string, string>;
  suggestions: string[];
}

export const api = {
  analyze: (password: string) => post<AnalysisResult>("/analyze", { password }),

  generate: (opts: {
    mode: "random" | "pronounceable" | "passphrase";
    length?: number;
    use_upper?: boolean;
    use_lower?: boolean;
    use_numbers?: boolean;
    use_symbols?: boolean;
    avoid_ambiguous?: boolean;
    word_count?: number;
    separator?: string;
    capitalize?: boolean;
    include_number?: boolean;
  }) => post<{ password: string; analysis: AnalysisResult }>("/generate", opts),

  policyValidate: (password: string, policy: Record<string, unknown>, username?: string, email?: string) =>
    post<{ compliant: boolean; violations: string[] }>("/policy/validate", {
      password,
      policy,
      username,
      email,
    }),

  bulkAudit: (passwords: string[]) =>
    post<{
      total_analyzed: number;
      unique_passwords: number;
      duplicate_groups: number;
      duplicate_password_count: number;
      average_score: number;
      risk_distribution: Record<string, number>;
      overall_health_score: number;
      results: {
        masked: string;
        score: number;
        label: string;
        is_duplicate: boolean;
        duplicate_count: number;
        top_finding: string | null;
      }[];
    }>("/audit/bulk", { passwords }),

  hibpCheck: (prefix: string) =>
    post<{ prefix: string; suffixes: { suffix: string; count: number }[] }>("/hibp/check", { prefix }),
};
