from app.database.mongodb import get_database


async def create_indexes():
    db = get_database()

    # Drop old conflicting index only for group_members
    try:
        await db.group_members.drop_index("group_id_1_user_id_1")
    except:
        pass

    # Posts indexes
    await db.posts.create_index("post_id", unique=True)
    await db.posts.create_index("created_at")
    await db.posts.create_index("category")
    await db.posts.create_index("likes_count")
    await db.posts.create_index("user_id")
    await db.posts.create_index("group_id")
    await db.posts.create_index([("content", "text")])

    # Comments indexes
    await db.comments.create_index("post_id")
    await db.comments.create_index("created_at")

    await db.comments.create_index(
    [("post_id", 1), ("created_at", -1)]
    )
    # Reactions indexes
    await db.reactions.create_index(
        [("post_id", 1), ("user_id", 1)],
        unique=True
    )

    # Users indexes
    await db.users.create_index("anonymous_name", unique=True)

    # Reports indexes
    await db.reports.create_index([("post_id", 1), ("reported_by", 1)])

    # Groups indexes
    await db.groups.create_index("creator_id")
    await db.groups.create_index("created_at")
    await db.groups.create_index("invite_code", sparse=True)  # ✅ no unique

    # Group members indexes
    await db.group_members.create_index(
        [("group_id", 1), ("user_id", 1)],
        unique=True
        
    )
    await db.group_members.create_index("user_id")

    # print("✅ Database indexes created successfully")