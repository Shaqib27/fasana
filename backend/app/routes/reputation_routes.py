from fastapi import APIRouter, Depends, HTTPException
from typing import Optional
from app.database.mongodb import get_database
from app.middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/api/reputation", tags=["Reputation"])


# 1️⃣ Get current user's reputation
@router.get("/me")
async def get_my_reputation(current_user: dict = Depends(get_current_user)):
    db = get_database()

    reputation = await db.reputations.find_one({"user_id": current_user["user_id"]})

    # Auto create reputation if missing
    if not reputation:
        reputation = {
            "user_id": current_user["user_id"],
            "reputation_score": 0,
            "level": "New Voice",
            "posts_count": 0,
            "comments_count": 0,
            "helpful_answers": 0,
            "reports_received": 0,
            "badges": []
        }

        await db.reputations.insert_one(reputation)

    reputation.pop("_id", None)

    return reputation

# 2️⃣ Get reputation of any user
@router.get("/user/{user_id}")
async def get_user_reputation(user_id: str):
    db = get_database()

    user = await db.users.find_one({"user_id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    reputation = await db.reputations.find_one({"user_id": user_id})
    if not reputation:
        raise HTTPException(status_code=404, detail="Reputation not found")

    reputation.pop("_id", None)

    return {
        "anonymous_name": user["anonymous_name"],
        "reputation_score": reputation["reputation_score"],
        "level": reputation["level"],
        "posts_count": reputation.get("posts_count", 0),
        "comments_count": reputation.get("comments_count", 0),
        "badges": reputation.get("badges", [])
    }


# 3️⃣ Get leaderboard (Top reputation users)
@router.get("/top-users")
async def get_top_users(limit: Optional[int] = 10):
    db = get_database()

    cursor = db.reputations.find().sort(
        [("reputation_score", -1)]
    ).limit(limit)

    reputations = await cursor.to_list(length=limit)

    top_users = []

    for rep in reputations:
        # ✅ FIX: Remove _id before processing
        rep.pop("_id", None)
        
        user = await db.users.find_one({"user_id": rep["user_id"]})

        if user:
            top_users.append({
                "anonymous_name": user["anonymous_name"],
                "reputation_score": rep["reputation_score"],
                "level": rep["level"]
            })

    return {
        "top_users": top_users
    }