import re
from typing import Tuple

HATE_SPEECH_KEYWORDS = [
    "kill yourself", "kys", "go die", "i hate all", "exterminate",
]

PROFANITY_WORDS = [
    "fuck", "shit", "bitch", "asshole", "cunt", "nigger", "faggot",
]


def check_content(content: str) -> Tuple[bool, str]:
    """
    Returns (is_safe, reason)
    """
    lower = content.lower()

    # Check hate speech
    for keyword in HATE_SPEECH_KEYWORDS:
        if keyword in lower:
            return False, "hate_speech"

    # Check profanity
    for word in PROFANITY_WORDS:
        pattern = r'\b' + re.escape(word) + r'\b'
        if re.search(pattern, lower):
            return False, "profanity"

    # Check length
    if len(content.strip()) < 3:
        return False, "too_short"

    # Check for spam patterns (repeated chars)
    if re.search(r'(.)\1{10,}', content):
        return False, "spam"


    return True, "clean"


def sanitize_content(content: str) -> str:
    """Replace profanity with asterisks"""
    lower = content.lower()
    result = content
    for word in PROFANITY_WORDS:
        pattern = re.compile(r'\b' + re.escape(word) + r'\b', re.IGNORECASE)
        replacement = word[0] + "*" * (len(word) - 2) + word[-1]
        result = pattern.sub(replacement, result)
    return result
