'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Post, CATEGORIES, CATEGORY_COLORS } from '@/types/post';
import { postService } from '@/services/postService';
import PostCard from '@/components/post/PostCard';
import { Compass } from 'lucide-react';

export default function CategoryPage() {
  const { name } = useParams<{ name: string }>();
  const decodedName = decodeURIComponent(name);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    setPosts([]);
    setPage(1);
    loadPosts(1, true);
  }, [name]);

  const loadPosts = async (pageNum: number, reset = false) => {
    setIsLoading(true);
    try {
      const res = await postService.getByCategory(decodedName, pageNum);
      if (reset) setPosts(res.posts);
      else setPosts(prev => [...prev, ...res.posts]);
      setHasMore(res.has_more);
      setPage(pageNum);
    } finally {
      setIsLoading(false);
    }
  };

  const categoryStyle = CATEGORY_COLORS[decodedName] || 'text-violet-400';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Category header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-ghost-500 text-sm mb-4">
          <Compass size={14} />
          <span>Explore</span>
        </div>
        <h1 className={`font-display text-4xl font-bold ${categoryStyle.split(' ')[0]} mb-2`}>
          {decodedName}
        </h1>
        <p className="text-ghost-500 text-sm">{posts.length > 0 ? `${posts.length}+ thoughts in this space` : 'Exploring...'}</p>
      </div>

      {/* Category selector */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map(cat => {
          const style = CATEGORY_COLORS[cat] || '';
          const isActive = cat === decodedName;
          return (
            <Link
              key={cat}
              href={`/category/${encodeURIComponent(cat)}`}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                isActive ? style : 'text-ghost-500 bg-void-700/40 border-white/5 hover:border-white/20 hover:text-ghost-300'
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {posts.map(post => <PostCard key={post.post_id} post={post} />)}
        {isLoading && [...Array(3)].map((_, i) => <div key={i} className="shimmer h-40 rounded-2xl" />)}
        {!isLoading && posts.length === 0 && (
          <div className="text-center py-16 text-ghost-500">
            <p>No posts in this category yet.</p>
          </div>
        )}
        {hasMore && !isLoading && (
          <button
            onClick={() => loadPosts(page + 1)}
            className="w-full py-3 rounded-xl border border-white/10 text-ghost-400 hover:text-ghost-200 text-sm transition-all"
          >
            Load more
          </button>
        )}
      </div>
    </div>
  );
}
