from fastapi import APIRouter, HTTPException, Depends, Request
from bson import ObjectId

from app.database.mongodb import get_database
from app.models.comment_model import CommentModel
from app.schemas.comment_schema import CreateCommentRequest, CommentResponse, CommentsListResponse
from app.middleware.auth_middleware import get_current_user
from app.middleware.rate_limit_middleware import limiter
from app.services.moderation_service import check_content, sanitize_content
from app.services.reputation_service import update_reputation

router = APIRouter(prefix="/api/comments", tags=["Comments"])


# ✅ MERGED ADD COMMENT
@router.post("", response_model=CommentResponse)
@limiter.limit("30/hour")
async def add_comment(
    request: Request,
    comment_data: CreateCommentRequest,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    # ✅ Support BOTH ways (safe merge)
    post = await db.posts.find_one({"post_id": comment_data.post_id})

    if not post:
        try:
            post = await db.posts.find_one({"_id": ObjectId(comment_data.post_id)})
        except:
            pass

    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # ✅ moderation
    is_safe, reason = check_content(comment_data.comment_text)
    if not is_safe and reason == "hate_speech":
        raise HTTPException(status_code=400, detail="Comment violates guidelines")

    text = sanitize_content(comment_data.comment_text)

    # ✅ create comment
    comment = CommentModel(
        post_id=comment_data.post_id,
        user_id=current_user["user_id"],
        anonymous_name=current_user["anonymous_name"],
        comment_text=text
    )

    comment_dict = comment.model_dump()

    result = await db.comments.insert_one(comment_dict)

    # ✅ update comment count (safe both ways)
    update_result = await db.posts.update_one(
        {"post_id": comment_data.post_id},
        {"$inc": {"comment_count": 1}}
    )

    if update_result.modified_count == 0:
        try:
            await db.posts.update_one(
                {"_id": ObjectId(comment_data.post_id)},
                {"$inc": {"comment_count": 1}}
            )
        except:
            pass

    await update_reputation(current_user["user_id"], "COMMENT_REACTION")

    # ✅ response fix
    comment_dict["comment_id"] = str(result.inserted_id)
    comment_dict["post_id"] = str(comment_data.post_id)
    comment_dict.pop("_id", None)

    return CommentResponse(**comment_dict)


# ✅ GET COMMENTS (unchanged)
@router.get("/{post_id}", response_model=CommentsListResponse)
async def get_comments(post_id: str):
    db = get_database()

    cursor = db.comments.find({"post_id": post_id}).sort([("created_at", 1)])
    comments_raw = await cursor.to_list(length=100)

    comments = []
    for c in comments_raw:
        c.pop("_id", None)
        comments.append(CommentResponse(**c))

    return CommentsListResponse(
        comments=comments,
        total=len(comments)
    )