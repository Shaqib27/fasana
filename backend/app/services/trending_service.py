from datetime import datetime, timezone
from typing import Dict

# Reputation weight for ranking
LEVEL_WEIGHT = {
    "New Voice": 1,
    "Thoughtful Mind": 2,
    "Wise Contributor": 3,
    "Community Guide": 4,
    "Legend Thinker": 5
}


def calculate_trending_score(post: Dict, level: str = "New Voice") -> float:
    """
    Trending Score Formula

    (2 × reactions) +
    (3 × comments) +
    (5 × reputation_weight) +
    recency_decay
    """

    reactions = post.get("likes_count", 0)
    comments = post.get("comment_count", 0)
    created_at = post.get("created_at", datetime.utcnow())

    # ✅ Convert string → datetime
    if isinstance(created_at, str):
        created_at = datetime.fromisoformat(created_at)

    # ✅ FIX timezone issue
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)

    hours_since = max(
        0.1,
        (datetime.now(timezone.utc) - created_at).total_seconds() / 3600
    )

    recency_decay = 1 / hours_since

    reputation_weight = LEVEL_WEIGHT.get(level, 1)

    score = (
        (2 * reactions) +
        (3 * comments) +
        (5 * reputation_weight) +
        recency_decay
    )

    return round(score, 4)


async def update_trending_scores(db):
    """
    Periodically update trending score for all posts
    """

    cursor = db.posts.find({"is_flagged": False})

    async for post in cursor:

        reputation = await db.reputations.find_one({"user_id": post["user_id"]})

        level = reputation.get("level") if reputation else "New Voice"

        score = calculate_trending_score(post, level)

        await db.posts.update_one(
            {"post_id": post["post_id"]},
            {"$set": {"trending_score": score}}
        )