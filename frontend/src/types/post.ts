export interface Post {
  post_id: string;
  user_id: string;
  anonymous_name: string;
  content: string;
  image_url?: string
  category: string;
  mood_tag?: string;
  likes_count: number;
  comment_count: number;
  report_count: number;
  created_at: string;
  is_flagged: boolean;
  trending_score: number;
  user_reaction?: string | null;

  level?: string;

  group_id?: string;
  group_name?: string;
}

export interface FeedResponse {
  posts: Post[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

export type SortOption = 'latest' | 'trending' | 'most_liked';

export const CATEGORIES = [
  'Confession',
  'Life Lessons',
  'Relationships',
  'Journey & Motivation',
  'Fantasy',
  'Humor',
  'Poetry Shayari',
  'Advice'
] as const;

export const MOODS = ['Happy', 'Sad', 'Anxious', 'Hopeful', 'Angry', 'Peaceful', 'Confused', 'Grateful'] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  '🤫 Confession': 'text-pink-400 bg-pink-400/10 border-pink-400/20',
  '📚 Life Lessons': 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  '❤️ Relationships': 'text-rose-400 bg-rose-400/10 border-rose-400/20',
  '🚀 Journey & Motivation': 'text-green-400 bg-green-400/10 border-green-400/20',
  '🌙 Fantasy': 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  '😂 Humor': 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  '📝 Poetry / Shayari': 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20',
  '❓ Advice': 'text-orange-400 bg-orange-400/10 border-orange-400/20'
};
