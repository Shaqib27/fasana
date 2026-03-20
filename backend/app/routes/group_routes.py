from fastapi import APIRouter, HTTPException, Depends
from app.database.mongodb import get_database
from app.schemas.group_schema import GroupCreate, GroupResponse
from datetime import datetime
from bson import ObjectId
import uuid
from app.middleware.auth_middleware import get_current_user
from app.routes.post_routes import serialize_post

router = APIRouter(prefix="/groups", tags=["Groups"])


def serialize_group(g, current_user_id=None):
    """Convert group MongoDB document to serializable dict"""
    invite_code = None
    if g.get("creator_id") == current_user_id:
        invite_code = g.get("invite_code")
    
    return {
        "group_id": str(g["_id"]),  # Convert ObjectId to string
        "name": g["name"],
        "description": g.get("description"),
        "members_count": g.get("members_count", 0),
        "type": g["type"],
        "creator_id": g.get("creator_id"),
        "invite_code": invite_code
    }


@router.post("", response_model=GroupResponse)
async def create_group(
    data: GroupCreate,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    invite_code = None
    if data.type == "invite":
        invite_code = uuid.uuid4().hex[:6]

    group = {
        "name": data.name,
        "description": data.description,
        "creator_id": current_user["user_id"],
        "type": data.type,
        "invite_code": invite_code,
        "members_count": 1,
        "created_at": datetime.utcnow()
    }

    result = await db.groups.insert_one(group)

    # creator auto join
    await db.group_members.insert_one({
        "group_id": str(result.inserted_id),
        "user_id": current_user["user_id"],
        "anonymous_name": f"Voice_{uuid.uuid4().hex[:4]}",
        "role": "admin",
        "joined_at": datetime.utcnow()
    })

    return {
        "group_id": str(result.inserted_id),
        "name": group["name"],
        "description": group["description"],
        "members_count": group["members_count"],
        "type": group["type"],
        "invite_code": invite_code,
        "creator_id": current_user["user_id"]
    }


@router.get("")
async def list_groups(current_user: dict = Depends(get_current_user)):
    db = get_database()
    groups = await db.groups.find().sort("created_at", -1).to_list(20)
    
    result = [serialize_group(g, current_user["user_id"]) for g in groups]
    
    return {"groups": result}


@router.get("/me")
async def get_my_groups(current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    memberships = await db.group_members.find(
        {"user_id": current_user["user_id"]}
    ).to_list(None)

    group_ids = []
    for m in memberships:
        try:
            group_ids.append(ObjectId(m["group_id"]))
        except:
            continue

    if not group_ids:
        return {"groups": []}

    groups = await db.groups.find(
        {"_id": {"$in": group_ids}}
    ).to_list(None)

    result = [serialize_group(g, current_user["user_id"]) for g in groups]
    
    return {"groups": result}


@router.get("/explore")
async def explore_groups(current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    memberships = await db.group_members.find(
        {"user_id": current_user["user_id"]}
    ).to_list(None)

    joined_group_ids = [ObjectId(m["group_id"]) for m in memberships]

    groups = await db.groups.find(
        {"_id": {"$nin": joined_group_ids}}
    ).sort("created_at", -1).to_list(20)

    result = [serialize_group(g, current_user["user_id"]) for g in groups]
    
    return {"groups": result}


@router.post("/join/{invite_code}")
async def join_group_by_invite(
    invite_code: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    group = await db.groups.find_one({"invite_code": invite_code})

    if not group:
        raise HTTPException(status_code=404, detail="Invalid invite code")

    group_id = str(group["_id"])

    # Prevent duplicate join
    existing_member = await db.group_members.find_one({
        "group_id": group_id,
        "user_id": current_user["user_id"]
    })

    if existing_member:
        return {"message": "Already joined"}

    member = {
        "group_id": group_id,
        "user_id": current_user["user_id"],
        "anonymous_name": f"Voice_{uuid.uuid4().hex[:4]}",
        "role": "member",
        "joined_at": datetime.utcnow()
    }

    await db.group_members.insert_one(member)

    await db.groups.update_one(
        {"_id": ObjectId(group_id)},
        {"$inc": {"members_count": 1}}
    )

    return {
        "message": "Joined group",
        "group_id": group_id
    }


@router.get("/{group_id}", response_model=GroupResponse)
async def get_group(group_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()

    try:
        group_object_id = ObjectId(group_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid group id")

    group = await db.groups.find_one({"_id": group_object_id})

    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    # 🔐 CHECK MEMBERSHIP
    membership = await db.group_members.find_one({
        "group_id": group_id,
        "user_id": current_user["user_id"]
    })

    # if invite group and user not member → block
    if group["type"] == "invite" and not membership:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this group"
        )

    return {
        "group_id": str(group["_id"]),
        "name": group["name"],
        "description": group.get("description"),
        "members_count": group.get("members_count", 0),
        "type": group["type"],
        "invite_code": group.get("invite_code"),
        "creator_id": group.get("creator_id")
    }


@router.post("/{group_id}/join")
async def join_group(
    group_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    try:
        group_object_id = ObjectId(group_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid group id")

    group = await db.groups.find_one({"_id": group_object_id})

    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    # ✅ block direct join for invite-only groups
    if group["type"] == "invite":
        raise HTTPException(
            status_code=403,
            detail="This group is invite-only. Use an invite code to join."
        )

    # prevent duplicate join
    existing_member = await db.group_members.find_one({
        "group_id": group_id,
        "user_id": current_user["user_id"]
    })

    if existing_member:
        return {"message": "Already joined"}

    member = {
        "group_id": group_id,
        "user_id": current_user["user_id"],
        "anonymous_name": f"Voice_{uuid.uuid4().hex[:4]}",
        "role": "member",
        "joined_at": datetime.utcnow()
    }

    await db.group_members.insert_one(member)

    await db.groups.update_one(
        {"_id": group_object_id},
        {"$inc": {"members_count": 1}}
    )

    return {"message": "Joined group"}


@router.get("/{group_id}/posts")
async def get_group_posts(
    group_id: str,
    page: int = 1,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    try:
        group = await db.groups.find_one({"_id": ObjectId(group_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid group id")

    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    # 🔐 membership check
    membership = await db.group_members.find_one({
        "group_id": group_id,
        "user_id": current_user["user_id"]
    })

    if group["type"] == "invite" and not membership:
        raise HTTPException(
            status_code=403,
            detail="You must join the group to see posts"
        )

    limit = 20
    skip = (page - 1) * limit

    posts = await db.posts.find(
        {"group_id": group_id}
    ).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)

    result = []

    for p in posts:
        # ✅ FIXED: Convert ObjectId to string BEFORE using it
        post_id = p.get("post_id")
        
        reaction = await db.reactions.find_one({
            "post_id": post_id,
            "user_id": current_user["user_id"]
        })

        user_reaction = reaction["reaction_type"] if reaction else None

        # serialize_post already handles ObjectId conversion
        post_data = await serialize_post(p, db, user_reaction)

        post_data["group_name"] = group["name"]

        result.append(post_data)

    return {
        "posts": result,
        "page": page
    }


@router.post("/{group_id}/leave")
async def leave_group(
    group_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    membership = await db.group_members.find_one({
        "group_id": group_id,
        "user_id": current_user["user_id"]
    })

    if not membership:
        raise HTTPException(status_code=400, detail="Not a member")

    await db.group_members.delete_one({
        "group_id": group_id,
        "user_id": current_user["user_id"]
    })

    await db.groups.update_one(
        {"_id": ObjectId(group_id)},
        {"$inc": {"members_count": -1}}
    )

    return {"message": "Left group"}