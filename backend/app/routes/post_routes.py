import os
import shutil
import uuid
from typing import Optional
from fastapi import APIRouter, HTTPException, Depends, Query, Request, UploadFile, File, Form

from app.database.mongodb import get_database
from app.models.post_model import PostModel
from app.schemas.post_schema import PostResponse, FeedResponse
from app.middleware.auth_middleware import get_current_user, get_optional_user
from app.middleware.rate_limit_middleware import limiter
from app.services.moderation_service import check_content, sanitize_content
from app.services.trending_service import calculate_trending_score
from app.services.reputation_service import update_reputation
from bson import ObjectId
from bson.errors import InvalidId
from pydantic import BaseModel
from datetime import datetime
UPLOAD_DIR = "uploads/images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

router = APIRouter(prefix="/api/posts", tags=["Posts"])


def get_post_id(post: dict) -> str:
    """Normalize post_id"""
    return post.get("post_id") or str(post["_id"])


async def serialize_post(post: dict, db, user_reaction=None):
    post_id = post.get("post_id") or str(post.get("_id"))
    user = await db.users.find_one({"user_id": post["user_id"]})
    response = {
        "post_id": post_id,
        "user_id": post.get("user_id"),
        "anonymous_name": user.get("anonymous_name") if user else "Anonymous",
        "content": post.get("content"),
        "category": post.get("category"),
        "mood_tag": post.get("mood_tag"),
        "image_url": post.get("image_url"),
        "created_at": post.get("created_at"),
        "trending_score": post.get("trending_score", 0),

        "comment_count": post.get("comment_count", 0),
        "report_count": post.get("report_count", 0),
        "is_flagged": post.get("is_flagged", False),

        # ✅ USE STORED VALUE (IMPORTANT)
        "likes_count": post.get("likes_count", 0),

        "user_reaction": user_reaction
    }

    # reputation
    reputation = await db.reputations.find_one({"user_id": post["user_id"]})
    response["level"] = reputation.get("level") if reputation else None

    return response

# CREATE POST
@router.post("/create", response_model=PostResponse)
@limiter.limit("10/hour")
async def create_post(
    request: Request,
    content: str = Form(...),
    category: str = Form(...),
    mood_tag: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    current_user: dict = Depends(get_current_user),
    group_id: Optional[str] = Form(None)
):

    db = get_database()

    is_safe, reason = check_content(content)
    if not is_safe and reason == "hate_speech":
        raise HTTPException(status_code=400, detail="Content violates community guidelines")

    content = sanitize_content(content)

    image_url = None

    if image:
        file_ext = image.filename.split(".")[-1]
        file_name = f"{uuid.uuid4()}.{file_ext}"
        file_path = f"{UPLOAD_DIR}/{file_name}"

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)

        image_url = file_path

    post = PostModel(
        user_id=current_user["user_id"],
        # anonymous_name=current_user["anonymous_name"],
        content=content,
        category=category,
        mood_tag=mood_tag,
        image_url=image_url,
        group_id=group_id
    )

    post_dict = post.model_dump()

    post_dict["trending_score"] = calculate_trending_score(post_dict)
    result = await db.posts.insert_one(post_dict)

    await db.users.update_one(
        {"user_id": current_user["user_id"]},
        {"$inc": {"post_count": 1}}
    )

    await update_reputation(current_user["user_id"], "POST_CREATED")

    serialized = await serialize_post(post_dict, db)

    return PostResponse(**serialized)


# FEED
@router.get("/feed", response_model=FeedResponse)
async def get_feed(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
    sort: str = Query("latest", regex="^(latest|trending|most_liked)$"),
    current_user: Optional[dict] = Depends(get_optional_user)
):

    db = get_database()

    skip = (page - 1) * limit

    sort_field = {
        "latest": [("created_at", -1)],
        "trending": [("trending_score", -1)],
        "most_liked": [("likes_count", -1)]
    }[sort]

    query = {
        "is_flagged": False,
        "group_id": None
    }

    total = await db.posts.count_documents(query)

    cursor = db.posts.find(query).sort(sort_field).skip(skip).limit(limit)

    posts_raw = await cursor.to_list(length=limit)

    posts = []

    for p in posts_raw:

        user_reaction = None

        if current_user:
            reaction = await db.reactions.find_one({
                "post_id": get_post_id(p),
                "user_id": current_user["user_id"]
            })

            user_reaction = reaction["reaction_type"] if reaction else None

        post_data = await serialize_post(p, db, user_reaction)

        posts.append(PostResponse(**post_data))

    return FeedResponse(
        posts=posts,
        total=total,
        page=page,
        limit=limit,
        has_more=(skip + limit) < total
    )


# TRENDING
@router.get("/trending", response_model=FeedResponse)
async def get_trending(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
    current_user: Optional[dict] = Depends(get_optional_user)
):

    db = get_database()

    skip = (page - 1) * limit

    query = {
        "is_flagged": False,
        "group_id": None
    }

    total = await db.posts.count_documents(query)

    cursor = db.posts.find(query).sort([("trending_score", -1)]).skip(skip).limit(limit)

    posts_raw = await cursor.to_list(length=limit)

    posts = []

    for p in posts_raw:

        user_reaction = None

        if current_user:
            reaction = await db.reactions.find_one({
                "post_id": get_post_id(p),
                "user_id": current_user["user_id"]
            })

            user_reaction = reaction["reaction_type"] if reaction else None

        post_data = await serialize_post(p, db, user_reaction)

        posts.append(PostResponse(**post_data))

    return FeedResponse(
        posts=posts,
        total=total,
        page=page,
        limit=limit,
        has_more=(skip + limit) < total
    )


# CATEGORY POSTS
@router.get("/category/{category}", response_model=FeedResponse)
async def get_by_category(
    category: str,
    page: int = Query(1),
    limit: int = Query(20),
    current_user: Optional[dict] = Depends(get_optional_user)
):

    db = get_database()

    skip = (page - 1) * limit

    query = {
        "category": category,
        "is_flagged": False,
        "group_id": None
    }

    total = await db.posts.count_documents(query)

    cursor = db.posts.find(query).sort([("created_at", -1)]).skip(skip).limit(limit)

    posts_raw = await cursor.to_list(length=limit)

    posts = []

    for p in posts_raw:

        user_reaction = None

        if current_user:
            reaction = await db.reactions.find_one({
                "post_id": get_post_id(p),
                "user_id": current_user["user_id"]
            })

            user_reaction = reaction["reaction_type"] if reaction else None

        post_data = await serialize_post(p, db, user_reaction)

        posts.append(PostResponse(**post_data))

    return FeedResponse(
        posts=posts,
        total=total,
        page=page,
        limit=limit,
        has_more=(skip + limit) < total
    )


# IMAGE UPLOAD
@router.post("/upload-image")
async def upload_image(file: UploadFile = File(...)):

    file_ext = file.filename.split(".")[-1]

    file_name = f"{uuid.uuid4()}.{file_ext}"

    file_path = f"{UPLOAD_DIR}/{file_name}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return {"image_url": file_path}


# SINGLE POST
@router.get("/{post_id}", response_model=PostResponse)
async def get_post(
    post_id: str,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    db = get_database()

    # =========================
    # FIND POST (UUID based)
    # =========================
    post = await db.posts.find_one({"post_id": post_id})

    # 🔥 fallback (optional safety if old data exists)
    if not post:
        try:
            post = await db.posts.find_one({"_id": ObjectId(post_id)})
        except:
            post = None

    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # =========================
    # USER REACTION
    # =========================
    user_reaction = None

    if current_user:
        reaction = await db.reactions.find_one({
            "post_id": post.get("post_id") or str(post["_id"]),
            "user_id": current_user["user_id"]
        })

        if reaction:
            user_reaction = reaction.get("reaction_type")

    # =========================
    # SERIALIZE POST
    # =========================
    post_data = await serialize_post(post, db, user_reaction)

    # =========================
    # EXTRA SAFETY (OPTIONAL)
    # =========================
    # Ensure defaults (prevents frontend crash)
    post_data.setdefault("likes_count", 0)
    post_data.setdefault("comment_count", 0)
    post_data.setdefault("report_count", 0)

    return PostResponse(**post_data)


# USER POSTS
@router.get("/user/{user_id}", response_model=FeedResponse)
async def get_user_posts(
    user_id: str,
    page: int = Query(1),
    limit: int = Query(20),
    current_user: Optional[dict] = Depends(get_optional_user)
):

    db = get_database()

    skip = (page - 1) * limit

    query = {
        "user_id": user_id,
        "is_flagged": False,
        "group_id": None
    }

    total = await db.posts.count_documents(query)

    cursor = db.posts.find(query).sort([("created_at", -1)]).skip(skip).limit(limit)

    posts_raw = await cursor.to_list(length=limit)

    posts = []

    # =========================
    # ✅ CALCULATE TOTAL LIKES (ALL POSTS)
    # =========================

    all_posts = await db.posts.find(
        {"user_id": user_id, "is_flagged": False, "group_id": None},
        {"post_id": 1}
    ).to_list(length=None)

    all_post_ids = [p.get("post_id") or str(p["_id"]) for p in all_posts]

    total_likes = await db.reactions.count_documents({
        "post_id": {"$in": all_post_ids},
        "reaction_type": "like"
    })

    # =========================
    # LOOP (NO total_likes update here)
    # =========================

    for p in posts_raw:

        # only for individual post display
        likes_count = await db.reactions.count_documents({
            "post_id": get_post_id(p),
            "reaction_type": "like"
        })

        user_reaction = None

        if current_user:
            reaction = await db.reactions.find_one({
                "post_id": get_post_id(p),
                "user_id": current_user["user_id"]
            })

            user_reaction = reaction["reaction_type"] if reaction else None

        post_data = await serialize_post(p, db, user_reaction)

        posts.append(PostResponse(**post_data))

    return {
        "posts": posts,
        "total": total,
        "page": page,
        "limit": limit,
        "has_more": (skip + limit) < total,
        "total_likes": total_likes
    }

# =========================
# UPDATE POST
# =========================

class UpdatePostRequest(BaseModel):
    content: str

@router.put("/{post_id}")
async def update_post(
    post_id: str,
    data: UpdatePostRequest,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    post = await db.posts.find_one({"post_id": post_id})

    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # 🔒 Ownership check
    if post["user_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not allowed")

    await db.posts.update_one(
        {"post_id": post_id},
        {
            "$set": {
                "content": data.content,
                "updated_at": datetime.utcnow()
            }
        }
    )

    return {"message": "Post updated"}


# =========================
# DELETE POST
# =========================

@router.delete("/{post_id}")
async def delete_post(
    post_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    post = await db.posts.find_one({"post_id": post_id})

    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # 🔒 Ownership check
    if post["user_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not allowed")

    # =========================
    # ✅ ADD THESE (NEW LOGIC)
    # =========================

    # 1. get likes count
    likes_count = post.get("likes_count", 0)

    # 2. update reputation
    await update_reputation(
        current_user["user_id"],
        "POST_DELETED",
        likes_count
    )

    # 3. decrease post count
    await db.users.update_one(
        {"user_id": current_user["user_id"]},
        {"$inc": {"post_count": -1}}
    )

    # 4. delete reactions (cleanup)
    await db.reactions.delete_many({"post_id": post_id})

    # =========================
    # EXISTING CODE (UNCHANGED)
    # =========================
    await db.posts.delete_one({"post_id": post_id})

    return {"message": "Post deleted"}