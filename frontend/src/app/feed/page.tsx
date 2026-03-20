'use client';

import { useState, useEffect, useCallback } from 'react';
import { Post, SortOption, CATEGORIES } from '@/types/post';
import { postService } from '@/services/postService';
import PostCard from '@/components/post/PostCard';
import { Flame, Clock, Star, Sparkles } from 'lucide-react';

const sortOptions: { value: SortOption; label: string; icon: any }[] = [
  { value: 'latest', label: 'Latest', icon: Clock },
  { value: 'trending', label: 'Trending', icon: Flame },
  { value: 'most_liked', label: 'Most Liked', icon: Star },
];

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [sort, setSort] = useState<SortOption>('latest');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setPosts([]);
    setPage(1);
    setHasMore(true);
    loadPosts(1, true);
  }, [sort]);

  const loadPosts = useCallback(async (pageNum: number, reset = false) => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const res = await postService.getFeed(pageNum, 20, sort);
      if (reset) {
        setPosts(res.posts);
      } else {
        setPosts(prev => [...prev, ...res.posts]);
      }
      setHasMore(res.has_more);
      setPage(pageNum);
    } catch { }
    finally { setIsLoading(false); }
  }, [sort, isLoading]);

  const loadMore = () => {
    if (hasMore && !isLoading) loadPosts(page + 1);
  };

  // ======================
  // ✅ ADD THIS (REFRESH AFTER EDIT)
  // ======================
  const refreshPosts = async () => {
    try {
      const res = await postService.getFeed(1, 20, sort);
      setPosts(res.posts);
      setPage(1);
      setHasMore(res.has_more);
    } catch (err) {
      console.log(err);
    }
  };

  // ======================
  // ✅ ADD THIS (DELETE FROM UI)
  // ======================
  const handleDelete = (postId: string) => {
    setPosts(prev => prev.filter(p => p.post_id !== postId));
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">

      {/* Sort tabs */}
      <div className="flex gap-2 mb-6">
        {sortOptions.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setSort(value)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${sort === value
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40'
                : 'text-ghost-400 hover:text-ghost-200 bg-void-800/60 hover:bg-void-700/60'
              }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {posts.map(post => (
          <PostCard
            key={post.post_id}
            post={post}

            // ✅ ADD THESE TWO ONLY
            onDelete={handleDelete}
            onUpdate={refreshPosts}
          />
        ))}

        {isLoading && (
          [...Array(3)].map((_, i) => (
            <div key={i} className="shimmer h-40 rounded-2xl" />
          ))
        )}

        {!isLoading && posts.length === 0 && (
          <div className="text-center py-16 text-ghost-500">
            <p className="text-lg">No thoughts yet.</p>
            <p className="text-sm mt-2">Be the first to share something.</p>
          </div>
        )}

        {hasMore && !isLoading && (
          <button
            onClick={loadMore}
            className="w-full py-3 rounded-xl border border-white/10 text-ghost-400 hover:text-ghost-200 hover:border-white/20 transition-all text-sm"
          >
            Load more
          </button>
        )}
      </div>
    </div>
  );
}