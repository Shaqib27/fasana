from rapidfuzz import fuzz

async def search_posts(query: str, category: Optional[str] = None, page: int = 1, limit: int = 20):
    db = get_database()
    
    # fetch more data for filtering
    cursor = db.posts.find({"is_flagged": False})
    posts = await cursor.to_list(100)

    results = []

    for post in posts:
       text = post.get("content", "")

        score = fuzz.partial_ratio(query.lower(), text)

        if score > 60:  # threshold
            post["score"] = score
            results.append(post)

    # sort by best match
    results.sort(key=lambda x: x["score"], reverse=True)

    return results[:limit]