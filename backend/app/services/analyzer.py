"""
Password strength analysis engine.

Everything here runs in-process on data the caller already typed —
nothing is logged, persisted, or sent anywhere. The scoring model is
a transparent, explainable heuristic (not a black box): every point
lost or gained is traceable to a specific rule, which is deliberate
for an educational security tool.
"""
import math
import re
from dataclasses import dataclass, field

from app.core.wordlists import (
    COMMON_PASSWORDS, DICTIONARY_WORDS, KEYBOARD_ROWS,
    SEQUENTIAL_ALPHA, SEQUENTIAL_NUMERIC, LEET_MAP,
)

# Crack-speed assumptions (guesses/second) for different attacker classes.
# Sourced from widely-cited hashcat benchmark orders of magnitude for
# 2025-era hardware. These are ballpark, clearly labeled as estimates.
ATTACK_SPEEDS = {
    "online_throttled": 100,            # login form with rate limiting
    "online_unthrottled": 10_000,       # login form, no rate limiting
    "offline_slow_hash": 10_000,        # bcrypt/argon2 stored hash, single GPU
    "offline_fast_hash": 50_000_000_000,  # unsalted MD5/SHA1, single high-end GPU
}


def _char_space(password: str) -> int:
    space = 0
    if re.search(r"[a-z]", password):
        space += 26
    if re.search(r"[A-Z]", password):
        space += 26
    if re.search(r"[0-9]", password):
        space += 10
    if re.search(r"[^a-zA-Z0-9]", password):
        space += 33  # common printable symbols
    if re.search(r"[^\x00-\x7F]", password):
        space += 100  # rough allowance for unicode
    return space or 1


def shannon_entropy_bits(password: str) -> float:
    """Entropy based on the actual observed character distribution."""
    if not password:
        return 0.0
    freq: dict[str, int] = {}
    for ch in password:
        freq[ch] = freq.get(ch, 0) + 1
    length = len(password)
    entropy_per_char = -sum(
        (count / length) * math.log2(count / length) for count in freq.values()
    )
    return round(entropy_per_char * length, 2)


def keyspace_entropy_bits(password: str) -> float:
    """Entropy assuming a uniform random draw from the detected character space —
    this is what actually matters for brute-force resistance."""
    space = _char_space(password)
    if not password:
        return 0.0
    return round(len(password) * math.log2(space), 2)


def _normalize_leet(s: str) -> str:
    return "".join(LEET_MAP.get(ch, ch) for ch in s.lower())


def detect_patterns(password: str) -> list[dict]:
    findings = []
    lower = password.lower()
    normalized = _normalize_leet(password)

    # Repeated characters (aaa, 1111)
    repeated = re.findall(r"(.)\1{2,}", password)
    if repeated:
        findings.append({
            "type": "repeated_characters",
            "severity": "medium",
            "detail": "Contains 3+ repeated characters in a row.",
        })

    # Sequential runs (abc, 123, cba, 321)
    def has_sequential_run(seq: str, s: str, min_run: int = 3) -> bool:
        s_low = s.lower()
        for i in range(len(s_low) - min_run + 1):
            chunk = s_low[i:i + min_run]
            if chunk in seq or chunk in seq[::-1]:
                return True
        return False

    if has_sequential_run(SEQUENTIAL_ALPHA, lower) or has_sequential_run(SEQUENTIAL_NUMERIC, lower):
        findings.append({
            "type": "sequential_characters",
            "severity": "medium",
            "detail": "Contains an alphabetical or numeric sequence (e.g. abc, 321).",
        })

    # Keyboard walk patterns (qwerty, asdf, zxcvbn)
    for row in KEYBOARD_ROWS:
        if has_sequential_run(row, lower, min_run=4) or has_sequential_run(row[::-1], lower, min_run=4):
            findings.append({
                "type": "keyboard_pattern",
                "severity": "high",
                "detail": "Contains a keyboard-adjacent walk (e.g. qwerty, asdf).",
            })
            break

    # Exact common password match
    if lower in COMMON_PASSWORDS:
        findings.append({
            "type": "common_password",
            "severity": "critical",
            "detail": "This exact password appears in common leaked-password lists.",
        })

    # Dictionary word embedded (direct or leetspeak-normalized)
    for word in DICTIONARY_WORDS:
        if word in lower or word in normalized:
            findings.append({
                "type": "dictionary_word",
                "severity": "high",
                "detail": f"Contains the common word '{word}' (or a leetspeak variant).",
            })
            break

    # Only digits or only letters
    if password.isdigit():
        findings.append({
            "type": "digits_only",
            "severity": "high",
            "detail": "Password contains digits only.",
        })
    elif password.isalpha():
        findings.append({
            "type": "letters_only",
            "severity": "medium",
            "detail": "Password contains letters only, no numbers or symbols.",
        })

    return findings


def estimate_crack_times(entropy_bits: float) -> dict:
    combinations = 2 ** entropy_bits
    # average case: attacker finds it halfway through the keyspace
    avg_guesses = combinations / 2
    result = {}
    for label, speed in ATTACK_SPEEDS.items():
        seconds = avg_guesses / speed
        result[label] = _humanize_seconds(seconds)
    return result


def _humanize_seconds(seconds: float) -> str:
    if seconds < 1:
        return "instantly"
    intervals = [
        ("century", 60 * 60 * 24 * 365 * 100),
        ("year", 60 * 60 * 24 * 365),
        ("month", 60 * 60 * 24 * 30),
        ("day", 60 * 60 * 24),
        ("hour", 60 * 60),
        ("minute", 60),
        ("second", 1),
    ]
    if seconds > intervals[0][1] * 1000:
        return "trillions of years+"
    for name, count in intervals:
        if seconds >= count:
            value = seconds / count
            unit = name if value < 2 else name + "s"
            return f"~{value:,.1f} {unit}"
    return "instantly"


@dataclass
class AnalysisResult:
    score: int
    label: str
    shannon_entropy: float
    keyspace_entropy: float
    length: int
    char_classes: dict
    findings: list = field(default_factory=list)
    crack_times: dict = field(default_factory=dict)
    suggestions: list = field(default_factory=list)


def analyze_password(password: str) -> AnalysisResult:
    length = len(password)
    classes = {
        "lowercase": bool(re.search(r"[a-z]", password)),
        "uppercase": bool(re.search(r"[A-Z]", password)),
        "numbers": bool(re.search(r"[0-9]", password)),
        "symbols": bool(re.search(r"[^a-zA-Z0-9]", password)),
        "unicode": bool(re.search(r"[^\x00-\x7F]", password)),
    }

    keyspace_bits = keyspace_entropy_bits(password)
    shannon_bits = shannon_entropy_bits(password)
    findings = detect_patterns(password)

    # --- Scoring model (0-100), fully explainable ---
    score = 0.0
    if not password:
        return AnalysisResult(0, "empty", 0, 0, 0, classes, [], {}, ["Enter a password to analyze."])

    # Length contributes up to 40 points, diminishing past 16 chars
    score += min(length, 16) * 2.0
    score += max(0, min(length - 16, 12)) * 0.5

    # Character variety, up to 30 points
    variety_count = sum(classes.values())
    score += variety_count * 6

    # Entropy bonus, up to 30 points
    score += min(keyspace_bits, 100) * 0.3

    # Penalties from pattern findings
    penalty_map = {"critical": 60, "high": 25, "medium": 12, "low": 5}
    for f in findings:
        score -= penalty_map.get(f["severity"], 5)

    score = max(0, min(100, round(score)))

    if score >= 85:
        label = "very strong"
    elif score >= 70:
        label = "strong"
    elif score >= 50:
        label = "moderate"
    elif score >= 25:
        label = "weak"
    else:
        label = "very weak"

    suggestions = []
    if length < 12:
        suggestions.append("Use at least 12 characters — length matters more than complexity.")
    if not classes["uppercase"]:
        suggestions.append("Add uppercase letters.")
    if not classes["lowercase"]:
        suggestions.append("Add lowercase letters.")
    if not classes["numbers"]:
        suggestions.append("Add numbers.")
    if not classes["symbols"]:
        suggestions.append("Add symbols (e.g. ! @ # $ %).")
    if any(f["type"] == "common_password" for f in findings):
        suggestions.append("This is a widely known password — change it immediately, anywhere it's reused.")
    if any(f["type"] == "dictionary_word" for f in findings):
        suggestions.append("Avoid dictionary words, even with number/symbol substitutions — crackers check those first.")
    if any(f["type"] == "keyboard_pattern" for f in findings):
        suggestions.append("Avoid keyboard-adjacent patterns like qwerty or asdf.")
    if any(f["type"] in ("repeated_characters", "sequential_characters") for f in findings):
        suggestions.append("Avoid repeated or sequential runs of characters.")
    if not suggestions:
        suggestions.append("Solid password — consider a passphrase for even easier recall at this strength.")

    return AnalysisResult(
        score=score,
        label=label,
        shannon_entropy=shannon_bits,
        keyspace_entropy=keyspace_bits,
        length=length,
        char_classes=classes,
        findings=findings,
        crack_times=estimate_crack_times(keyspace_bits),
        suggestions=suggestions,
    )
