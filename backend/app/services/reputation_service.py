from datetime import datetime
from app.database.mongodb import get_database


REPUTATION_POINTS = {
    "POST_CREATED": 5,
    "POST_REACTION": 2,
    "COMMENT_REACTION": 3,
    "HELPFUL_ADVICE": 10,
    "POST_REPORTED": -10,
    "COMMENT_REPORTED": -5,
    "REMOVE_REACTION": -2
    # ✅ NOT adding POST_DELETED here (handled separately)
}

def calculate_level(score: int):

    if score < 80:
        return "New Voice"

    elif score < 200:
        return "Thoughtful Mind"

    elif score < 500:
        return "Wise Contributor"

    elif score < 1000:
        return "Community Guide"

    else:
        return "Legend Thinker"


# ✅ UPDATED FUNCTION (added likes_count)
async def update_reputation(user_id: str, action: str, likes_count: int = 0):

    print("Reputation update called:", user_id, action)

    db = get_database()

    reputation = await db.reputations.find_one({"user_id": user_id})

    if not reputation:
        print("Reputation document not found")
        return

    points = REPUTATION_POINTS.get(action, 0)

    current_score = reputation.get("reputation_score", 0)

    # =========================
    # EXISTING LOGIC
    # =========================
    new_score = current_score + points

    # =========================
    # ✅ ADD THIS BLOCK (POST DELETE)
    # =========================
    if action == "POST_DELETED":
        print("Handling post deletion impact")

        # base penalty (same as POST_CREATED reverse)
        new_score -= 5

        # remove likes impact
        new_score -= likes_count * 2

    # =========================
    # ✅ SAFETY (NO NEGATIVE SCORE)
    # =========================
    if new_score < 0:
        new_score = 0

    new_level = calculate_level(new_score)

    print("Old score:", current_score, "New score:", new_score)

    await db.reputations.update_one(
        {"user_id": user_id},
        {
            "$set": {
                "reputation_score": new_score,
                "level": new_level,
                "updated_at": datetime.utcnow()
            }
        }
    )