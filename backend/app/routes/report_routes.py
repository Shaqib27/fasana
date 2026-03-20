from fastapi import APIRouter, HTTPException, Depends
from app.database.mongodb import get_database
from app.models.report_model import ReportModel
from app.schemas.report_schema import CreateReportRequest
from app.middleware.auth_middleware import get_current_user
from app.core.settings import settings
from app.services.reputation_service import update_reputation

router = APIRouter(prefix="/api/report", tags=["Reports"])


@router.post("")
async def report_post(
    report_data: CreateReportRequest,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()

    # Check if post exists
    post = await db.posts.find_one({"post_id": report_data.post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Prevent duplicate reports
    existing = await db.reports.find_one(
        {"post_id": report_data.post_id, "reported_by": current_user["user_id"]}
    )

    if existing:
        raise HTTPException(status_code=409, detail="You have already reported this post")

    # Create report
    report = ReportModel(
        post_id=report_data.post_id,
        reported_by=current_user["user_id"],
        reason=report_data.reason
    )

    await db.reports.insert_one(report.model_dump())

    # Increase report count on post
    result = await db.posts.find_one_and_update(
        {"post_id": report_data.post_id},
        {"$inc": {"report_count": 1}},
        return_document=True
    )

    # Reduce reputation of post author
    await update_reputation(post["user_id"], "POST_REPORTED")

    # Auto flag post if threshold reached
    if result and result.get("report_count", 0) >= settings.REPORT_FLAG_THRESHOLD:
        await db.posts.update_one(
            {"post_id": report_data.post_id},
            {"$set": {"is_flagged": True}}
        )

    return {"message": "Report submitted successfully"}