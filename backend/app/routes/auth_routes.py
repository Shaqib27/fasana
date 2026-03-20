from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime, timedelta
from app.database.mongodb import get_database
from app.models.user_model import UserModel
from app.services.username_service import generate_unique_username
from app.core.security import create_access_token
from app.middleware.auth_middleware import get_current_user
from app.schemas.user_schema import AuthResponse, UserResponse
from passlib.context import CryptContext
from app.schemas.auth_schema import SignupRequest, LoginRequest
from app.models.reputation_model import ReputationModel

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.get("/me")
async def get_my_profile(current_user: dict = Depends(get_current_user)):
    db = get_database()

    # ✅ Get user data
    user = await db.users.find_one({"user_id": current_user["user_id"]})

    # ✅ Get reputation
    reputation = await db.reputations.find_one({"user_id": current_user["user_id"]})

    if not reputation:
        reputation = {
            "user_id": current_user["user_id"],
            "reputation_score": 0,
            "level": "New Voice"
        }
        await db.reputations.insert_one(reputation)

    # ✅ Clean _id
    if user:
        user.pop("_id", None)
    reputation.pop("_id", None)

    # ✅ FINAL RESPONSE (IMPORTANT)
    return {
        "user_id": current_user["user_id"],
        "anonymous_name": user.get("anonymous_name") if user else None,
        "post_count": user.get("post_count", 0) if user else 0,
        "total_likes_received": user.get("total_likes_received", 0) if user else 0,
        "created_at": user.get("created_at") if user else None,
        "reputation": reputation.get("reputation_score", 0),
        "level": reputation.get("level")
    }

@router.post("/regenerate-username")
async def regenerate_username(current_user: dict = Depends(get_current_user)):
    """Regenerate anonymous username (once per 2 days)"""
    db = get_database()

    last_change = current_user.get("last_username_change")
    if last_change:
        days_since = (datetime.utcnow() - last_change).days
        if days_since < 2:
            remaining = 2 - days_since
            raise HTTPException(
                status_code=429,
                detail=f"You can regenerate your username in {remaining} days"
            )

    new_username = await generate_unique_username()
    now = datetime.utcnow()

    await db.users.update_one(
        {"user_id": current_user["user_id"]},
        {"$set": {"anonymous_name": new_username, "last_username_change": now}}
    )

    return {"anonymous_name": new_username, "message": "Username updated successfully"}


@router.post("/signup", response_model=AuthResponse)
async def signup(data: SignupRequest):
    """Create a new account with email and password"""
    db = get_database()

    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")

    username = await generate_unique_username()
    hashed_password = pwd_context.hash(data.password)

    user = UserModel(
        anonymous_name=username,
        email=data.email,
        password=hashed_password
    )
    user_dict = user.model_dump()

    await db.users.insert_one(user_dict)

    reputation = ReputationModel(user_id=user.user_id)
    await db.reputations.insert_one(reputation.to_dict())

    token = create_access_token({"user_id": user.user_id})

    # ✅ Remove _id and password before creating response
    user_dict.pop("_id", None)
    user_dict.pop("password", None)

    return AuthResponse(
        token=token,
        user=UserResponse(**user_dict)
    )


@router.post("/login", response_model=AuthResponse)
async def login(data: LoginRequest):
    """Login with email and password — rejects if account doesn't exist"""
    db = get_database()

    user = await db.users.find_one({"email": data.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not pwd_context.verify(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # 🔹 Ensure reputation exists
    reputation = await db.reputations.find_one({"user_id": user["user_id"]})

    if not reputation:
        reputation = ReputationModel(user_id=user["user_id"])
        await db.reputations.insert_one(reputation.to_dict())

    token = create_access_token({"user_id": user["user_id"]})

    # ✅ Remove _id and password before creating response
    user.pop("_id", None)
    user.pop("password", None)

    return AuthResponse(
        token=token,
        user=UserResponse(**user)
    )