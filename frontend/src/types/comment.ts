export interface Comment {
  comment_id: string;
  post_id: string;
  user_id: string;
  anonymous_name: string;
  comment_text: string;
  created_at: string;
}

export interface CommentsListResponse {
  comments: Comment[];
  total: number;
}
