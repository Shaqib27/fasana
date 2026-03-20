from app.core.security import create_access_token, decode_access_token

def generate_user_token(user_id: str, anonymous_name: str) -> str:
    return create_access_token({"user_id": user_id, "anonymous_name": anonymous_name})
