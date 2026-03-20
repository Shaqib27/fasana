from fastapi import APIRouter, HTTPException, Depends
from app.database.mongodb import get_database
from app.models.reaction_model import ReactionModel
from app.schemas.reaction_schema import AddReactionRequest
from app.middleware.auth_middleware import get_current_user
from app.services.reputation_service import update_reputation
from app.services.trending_service import calculate_trending_score

router = APIRouter(prefix="/api/reactions", tags=["Reactions"])


@router.post("/add")
async def add_reaction(
    reaction_data: AddReactionRequest,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    # ✅ Find post ONLY by post_id
    post = await db.posts.find_one({"post_id": reaction_data.post_id})

    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    normalized_post_id = post["post_id"]

    # ✅ Check existing reaction
    existing = await db.reactions.find_one({
        "post_id": normalized_post_id,
        "user_id": current_user["user_id"]
    })

    # =========================
    # 🔁 CASE 1: USER ALREADY REACTED
    # =========================
    if existing:

        # ❌ SAME REACTION → REMOVE
        if existing["reaction_type"] == reaction_data.reaction_type:

            await db.reactions.delete_one({
                "post_id": normalized_post_id,
                "user_id": current_user["user_id"]
            })

            if existing["reaction_type"] == "like":
                await db.posts.update_one(
                    {"post_id": normalized_post_id, "likes_count": {"$gt": 0}},
                    {"$inc": {"likes_count": -1}}
                )

                await db.users.update_one(
                    {"user_id": post["user_id"], "total_likes_received": {"$gt": 0}},
                    {"$inc": {"total_likes_received": -1}}
                )

            await update_reputation(post["user_id"], "REMOVE_REACTION")

            # ✅ Update trending
            new_score = calculate_trending_score(post)
            await db.posts.update_one(
                {"post_id": normalized_post_id},
                {"$set": {"trending_score": new_score}}
            )

            return {"message": "Reaction removed", "action": "removed"}

        # 🔄 DIFFERENT REACTION → UPDATE
        else:
            old_type = existing["reaction_type"]
            new_type = reaction_data.reaction_type

            await db.reactions.update_one(
                {
                    "post_id": normalized_post_id,
                    "user_id": current_user["user_id"]
                },
                {"$set": {"reaction_type": new_type}}
            )

            if old_type == "like" and new_type != "like":
                await db.posts.update_one(
                    {"post_id": normalized_post_id, "likes_count": {"$gt": 0}},
                    {"$inc": {"likes_count": -1}}
                )

                await db.users.update_one(
                    {"user_id": post["user_id"], "total_likes_received": {"$gt": 0}},
                    {"$inc": {"total_likes_received": -1}}
                )

            elif old_type != "like" and new_type == "like":
                await db.posts.update_one(
                    {"post_id": normalized_post_id},
                    {"$inc": {"likes_count": 1}}
                )

                await db.users.update_one(
                    {"user_id": post["user_id"]},
                    {"$inc": {"total_likes_received": 1}}
                )

            # ✅ Update trending
            new_score = calculate_trending_score(post)
            await db.posts.update_one(
                {"post_id": normalized_post_id},
                {"$set": {"trending_score": new_score}}
            )

            return {
                "message": "Reaction updated",
                "action": "updated",
                "reaction_type": new_type
            }

    # =========================
    # ➕ CASE 2: NEW REACTION
    # =========================
    reaction = ReactionModel(
        post_id=normalized_post_id,
        user_id=current_user["user_id"],
        reaction_type=reaction_data.reaction_type
    )

    await db.reactions.insert_one(reaction.model_dump())

    if reaction_data.reaction_type == "like":
        await db.posts.update_one(
            {"post_id": normalized_post_id},
            {"$inc": {"likes_count": 1}}
        )

        await db.users.update_one(
            {"user_id": post["user_id"]},
            {"$inc": {"total_likes_received": 1}}
        )

    await update_reputation(post["user_id"], "POST_REACTION")

    # ✅ Update trending
    new_score = calculate_trending_score(post)
    await db.posts.update_one(
        {"post_id": normalized_post_id},
        {"$set": {"trending_score": new_score}}
    )

    return {
        "message": "Reaction added",
        "action": "added",
        "reaction_type": reaction_data.reaction_type
    }