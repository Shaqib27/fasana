export interface User {
  user_id: string;
  anonymous_name: string;
  created_at: string;
  last_active: string;
  post_count: number;
  total_likes_received: number;
  last_username_change?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
