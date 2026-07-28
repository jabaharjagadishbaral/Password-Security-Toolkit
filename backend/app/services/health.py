from collections import Counter

from app.services.analyzer import analyze_password


def audit_passwords(passwords: list[str]) -> dict:
    passwords = [p for p in passwords if p.strip()]
    total = len(passwords)
    counts = Counter(passwords)
    duplicates = {pw: c for pw, c in counts.items() if c > 1}

    results = []
    risk_buckets = {"very weak": 0, "weak": 0, "moderate": 0, "strong": 0, "very strong": 0}
    total_score = 0

    for pw in passwords:
        result = analyze_password(pw)
        risk_buckets[result.label] += 1
        total_score += result.score
        results.append({
            "masked": _mask(pw),
            "score": result.score,
            "label": result.label,
            "is_duplicate": counts[pw] > 1,
            "duplicate_count": counts[pw],
            "top_finding": result.findings[0]["type"] if result.findings else None,
        })

    avg_score = round(total_score / total, 1) if total else 0

    return {
        "total_analyzed": total,
        "unique_passwords": len(counts),
        "duplicate_groups": len(duplicates),
        "duplicate_password_count": sum(c for c in duplicates.values()),
        "average_score": avg_score,
        "risk_distribution": risk_buckets,
        "overall_health_score": avg_score,
        "results": results,
    }


def _mask(pw: str) -> str:
    if len(pw) <= 2:
        return "*" * len(pw)
    return pw[0] + "*" * (len(pw) - 2) + pw[-1]
