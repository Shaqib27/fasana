from datetime import datetime


class ReputationModel:

    def __init__(
        self,
        user_id: str,
        reputation_score: int = 0,
        level: str = "New Voice",
        posts_count: int = 0,
        comments_count: int = 0,
        helpful_answers: int = 0,
        reports_received: int = 0,
        badges: list = None,
    ):

        self.user_id = user_id
        self.reputation_score = reputation_score
        self.level = level
        self.posts_count = posts_count
        self.comments_count = comments_count
        self.helpful_answers = helpful_answers
        self.reports_received = reports_received
        self.badges = badges or []
        self.created_at = datetime.utcnow()
        self.updated_at = datetime.utcnow()

    def to_dict(self):
        return {
            "user_id": self.user_id,
            "reputation_score": self.reputation_score,
            "level": self.level,
            "posts_count": self.posts_count,
            "comments_count": self.comments_count,
            "helpful_answers": self.helpful_answers,
            "reports_received": self.reports_received,
            "badges": self.badges,
            "created_at": self.created_at,
            "updated_at": self.updated_at
        }