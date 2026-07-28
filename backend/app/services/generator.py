"""
Password & passphrase generation.

Uses Python's `secrets` module exclusively (CSPRNG backed by the OS,
e.g. /dev/urandom) — never `random`, which is not safe for security
tokens or passwords.
"""
import secrets
import string

AMBIGUOUS = "Il1O0o"

# Small curated diceware-style word list (EFF-inspired, trimmed for demo size).
# Words are short, unambiguous to type, and free of profanity/sensitive terms.
DICEWARE_WORDS = [
    "anchor", "bramble", "cactus", "dolphin", "ember", "falcon", "granite",
    "harbor", "ivory", "jungle", "kayak", "lantern", "meadow", "nectar",
    "oasis", "pebble", "quartz", "raven", "summit", "thicket", "umbrella",
    "velvet", "willow", "yonder", "zephyr", "amber", "boulder", "canyon",
    "driftwood", "echo", "fjord", "glacier", "horizon", "island", "juniper",
    "kelp", "lagoon", "marble", "nimbus", "orchid", "prairie", "quiver",
    "ridge", "sable", "tundra", "urchin", "valley", "wharf", "yarrow",
    "zenith", "basalt", "cedar", "delta", "elm", "frost", "grove",
    "haven", "indigo", "jasper", "knoll", "lichen", "moss", "north",
    "opal", "pine", "quail", "reef", "slate", "timber", "vale",
]

PRONOUNCEABLE_CONSONANTS = "bcdfghjklmnpqrstvwxyz"
PRONOUNCEABLE_VOWELS = "aeiou"


def generate_random(
    length: int = 16,
    use_upper: bool = True,
    use_lower: bool = True,
    use_numbers: bool = True,
    use_symbols: bool = True,
    avoid_ambiguous: bool = False,
    custom_symbols: str | None = None,
) -> str:
    length = max(4, min(128, length))
    symbols = custom_symbols if custom_symbols else "!@#$%^&*()-_=+[]{};:,.<>?/"

    pools = []
    if use_lower:
        pools.append(string.ascii_lowercase)
    if use_upper:
        pools.append(string.ascii_uppercase)
    if use_numbers:
        pools.append(string.digits)
    if use_symbols:
        pools.append(symbols)

    if not pools:
        pools = [string.ascii_lowercase]

    if avoid_ambiguous:
        pools = ["".join(c for c in pool if c not in AMBIGUOUS) for pool in pools]

    all_chars = "".join(pools)

    # Guarantee at least one char from each selected pool, then fill the rest.
    result = [secrets.choice(pool) for pool in pools]
    while len(result) < length:
        result.append(secrets.choice(all_chars))

    # Fisher-Yates shuffle using the CSPRNG so guaranteed chars aren't
    # predictably placed at the front.
    for i in range(len(result) - 1, 0, -1):
        j = secrets.randbelow(i + 1)
        result[i], result[j] = result[j], result[i]

    return "".join(result[:length])


def generate_pronounceable(length: int = 14, use_numbers: bool = True, use_symbols: bool = True) -> str:
    length = max(6, min(64, length))
    chars = []
    use_consonant = True
    while len("".join(chars)) < length:
        if use_consonant:
            chars.append(secrets.choice(PRONOUNCEABLE_CONSONANTS))
        else:
            chars.append(secrets.choice(PRONOUNCEABLE_VOWELS))
        use_consonant = not use_consonant

    word = "".join(chars)[:length]
    # Capitalize a random letter for variety
    pos = secrets.randbelow(len(word))
    word = word[:pos] + word[pos].upper() + word[pos + 1:]

    suffix = ""
    if use_numbers:
        suffix += str(secrets.randbelow(90) + 10)
    if use_symbols:
        suffix += secrets.choice("!@#$%&*")
    return word + suffix


def generate_passphrase(
    word_count: int = 5,
    separator: str = "-",
    capitalize: bool = True,
    include_number: bool = True,
) -> str:
    word_count = max(3, min(12, word_count))
    words = [secrets.choice(DICEWARE_WORDS) for _ in range(word_count)]
    if capitalize:
        words = [w.capitalize() for w in words]
    if include_number:
        idx = secrets.randbelow(len(words))
        words[idx] = words[idx] + str(secrets.randbelow(90) + 10)
    return separator.join(words)
