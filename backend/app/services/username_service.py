import random
import string
import uuid
from app.database.mongodb import get_database


# 🔥 (Optional) Cleaner version (no confusing chars like O, 0, I, 1)
def generate_code_clean():
    chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    return ''.join(random.choices(chars, k=5))


# 🔥 Async function to ensure uniqueness
async def generate_unique_username():
    db = get_database()
    max_attempts = 50

    for _ in range(max_attempts):
        username = generate_code_clean()

        existing = await db.users.find_one({"anonymous_name": username})
        if not existing:
            return username

    # 🔥 fallback (guaranteed unique style)
    return uuid.uuid4().hex[:5].upper()