"""
Static word lists used for offline pattern detection.
Kept small and dependency-free on purpose so the whole toolkit
runs with zero external network calls except the opt-in HIBP check.
"""

# Top common passwords (subset of well-known leaked-password corpora)
COMMON_PASSWORDS = {
    "123456", "123456789", "12345678", "12345", "1234567", "password",
    "qwerty", "abc123", "111111", "123123", "letmein", "iloveyou",
    "admin", "welcome", "monkey", "login", "princess", "qwerty123",
    "solo", "starwars", "dragon", "master", "hello", "freedom",
    "whatever", "trustno1", "1qaz2wsx", "sunshine", "shadow",
    "football", "baseball", "superman", "michael", "ninja", "mustang",
    "password1", "123qwe", "1q2w3e4r", "changeme", "passw0rd",
    "qazwsx", "zaq1zaq1", "000000", "121212", "1qaz@wsx", "google",
    "flower", "hottie", "loveme", "jordan23", "harley", "ranger",
}

# Common dictionary words that meaningfully weaken a password when present
DICTIONARY_WORDS = {
    "password", "admin", "welcome", "login", "master", "dragon",
    "monkey", "sunshine", "princess", "football", "baseball",
    "superman", "batman", "shadow", "ninja", "summer", "winter",
    "spring", "autumn", "love", "money", "secret", "freedom",
    "trust", "hello", "world", "computer", "internet", "letmein",
    "iloveyou", "whatever", "abc", "test", "user", "guest",
    "qwerty", "asdf", "zxcv", "root", "system", "server", "network",
}

# Keyboard-adjacency rows (QWERTY) used to detect walked patterns
KEYBOARD_ROWS = [
    "`1234567890-=",
    "qwertyuiop[]\\",
    "asdfghjkl;'",
    "zxcvbnm,./",
]

SEQUENTIAL_ALPHA = "abcdefghijklmnopqrstuvwxyz"
SEQUENTIAL_NUMERIC = "0123456789"

# Common leetspeak substitutions, used to normalize before dictionary checks
LEET_MAP = {
    "0": "o", "1": "i", "3": "e", "4": "a", "5": "s",
    "7": "t", "8": "b", "@": "a", "$": "s", "!": "i",
}
