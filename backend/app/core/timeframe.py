"""Shared helper for parsing the `timeframe` query param used across metrics endpoints."""

import re

_TIMEFRAME_RE = re.compile(r"^(\d+)d$")
DEFAULT_TIMEFRAME = "30d"


def parse_timeframe_days(timeframe: str) -> int:
    """Parse a timeframe like '30d' / '90d' / '180d' into a day count.

    Falls back to the 30-day default for anything unrecognized rather than
    erroring, so a malformed query param degrades gracefully.
    """
    match = _TIMEFRAME_RE.match(timeframe.strip().lower())
    if not match:
        return 30
    days = int(match.group(1))
    return days if days > 0 else 30
