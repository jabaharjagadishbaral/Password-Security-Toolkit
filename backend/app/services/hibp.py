"""
Have I Been Pwned integration using the k-Anonymity model.

SECURITY NOTE: the full password NEVER reaches this backend for this
feature. The frontend computes SHA-1 client-side and sends only the
first 5 hex characters of the hash. This module forwards that 5-char
prefix to HIBP's public range API and returns the candidate suffix
list, which the frontend matches locally against the hash it already
computed. Nobody in this chain — not this server, not HIBP — ever
sees the plaintext password or the full hash.
"""
import re

import aiohttp

HIBP_RANGE_URL = "https://api.pwnedpasswords.com/range/{prefix}"


class HibpError(Exception):
    pass


async def check_prefix(prefix: str) -> list[dict]:
    prefix = prefix.strip().upper()
    if not re.fullmatch(r"[0-9A-F]{5}", prefix):
        raise HibpError("Invalid hash prefix — expected 5 hex characters.")

    headers = {
        "User-Agent": "Password-Security-Toolkit-Educational-Tool",
        "Add-Padding": "true",
    }
    async with aiohttp.ClientSession() as session:
        async with session.get(HIBP_RANGE_URL.format(prefix=prefix), headers=headers, timeout=10) as resp:
            if resp.status != 200:
                raise HibpError(f"HIBP service returned status {resp.status}")
            text = await resp.text()

    suffixes = []
    for line in text.splitlines():
        if ":" not in line:
            continue
        suffix, count = line.split(":")
        count = int(count)
        if count > 0:  # padding entries come back as 0
            suffixes.append({"suffix": suffix.strip(), "count": count})
    return suffixes
