"""
Run with: pytest -v
(from the backend/ directory, with requirements installed)
"""
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.services.analyzer import analyze_password, keyspace_entropy_bits, detect_patterns
from app.services.generator import generate_random, generate_pronounceable, generate_passphrase
from app.services.policy import validate_policy
from app.services.health import audit_passwords


class TestAnalyzer:
    def test_empty_password_scores_zero(self):
        result = analyze_password("")
        assert result.score == 0
        assert result.label == "empty"

    def test_common_password_scores_very_low(self):
        result = analyze_password("qwerty")
        assert result.score < 25
        assert any(f["type"] == "common_password" for f in result.findings)

    def test_strong_random_password_scores_high(self):
        result = analyze_password("xK9#mQ2$vL8pR!wZ4nF7&tY")
        assert result.score >= 80
        assert result.label in ("strong", "very strong")

    def test_detects_keyboard_walk(self):
        findings = detect_patterns("qwerty123")
        assert any(f["type"] == "keyboard_pattern" for f in findings)

    def test_detects_sequential_run(self):
        findings = detect_patterns("abc12345XY")
        assert any(f["type"] == "sequential_characters" for f in findings)

    def test_entropy_increases_with_character_variety(self):
        low = keyspace_entropy_bits("aaaaaaaa")
        high = keyspace_entropy_bits("aB3$xZ9!")
        assert high > low

    def test_leetspeak_dictionary_word_detected(self):
        findings = detect_patterns("p4ssw0rd")
        assert any(f["type"] == "dictionary_word" for f in findings)


class TestGenerator:
    def test_random_respects_length(self):
        pw = generate_random(length=24)
        assert len(pw) == 24

    def test_random_avoids_ambiguous_when_requested(self):
        pw = generate_random(length=50, avoid_ambiguous=True)
        assert not any(c in "Il1O0o" for c in pw)

    def test_pronounceable_min_length(self):
        pw = generate_pronounceable(length=4)
        assert len(pw) >= 6  # clamped to the service's minimum

    def test_passphrase_word_count(self):
        pw = generate_passphrase(word_count=6, include_number=False)
        assert len(pw.split("-")) == 6

    def test_generated_passwords_are_not_identical(self):
        samples = {generate_random(16) for _ in range(20)}
        assert len(samples) == 20  # CSPRNG should never collide at this sample size


class TestPolicy:
    def test_rejects_short_password(self):
        result = validate_policy("Ab1!", {"min_length": 12})
        assert not result["compliant"]
        assert any("12 characters" in v for v in result["violations"])

    def test_accepts_compliant_password(self):
        result = validate_policy("Str0ng&Unique9Pass", {"min_length": 12})
        assert result["compliant"]

    def test_rejects_password_containing_username(self):
        result = validate_policy("jsmith2024!A", {}, {"username": "jsmith"})
        assert not result["compliant"]


class TestHealthAudit:
    def test_detects_duplicates(self):
        report = audit_passwords(["hunter2", "hunter2", "Str0ng&Unique9Pass"])
        assert report["duplicate_groups"] == 1
        assert report["duplicate_password_count"] == 2

    def test_masks_passwords_in_output(self):
        report = audit_passwords(["supersecret"])
        assert "supersecret" not in str(report["results"])
