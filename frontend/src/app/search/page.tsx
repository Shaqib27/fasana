'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Post, CATEGORIES, CATEGORY_COLORS } from '@/types/post';
import { postService } from '@/services/postService';
import PostCard from '@/components/post/PostCard';
import { Search, X, Loader2, Compass } from 'lucide-react';

export default function DiscoverPage() {
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      setPosts([]);
      setHasSearched(false);
      return;
    }

    debounceRef.current = setTimeout(() => doSearch(query), 400);
  }, [query]);

  const doSearch = async (q: string) => {
    setIsLoading(true);
    setHasSearched(true);
    try {
      const res = await postService.search(q);
      setPosts(res.posts);
    } catch { }
    finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-center gap-2 text-ghost-500 text-sm mb-4">
        <Compass size={14} />
        <span>Discover</span>
      </div>

      <h1 className="font-display text-3xl font-bold text-ghost-100 mb-6">
        Explore thoughts
      </h1>

      {/* Search input */}
      <div className="relative mb-8">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ghost-500" />

        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search thoughts, groups, categories..."
          className="w-full bg-void-800/60 border border-white/10 rounded-2xl pl-10 pr-10 py-4 text-ghost-200 placeholder:text-ghost-600 text-sm transition-all"
        />

        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-ghost-500 hover:text-ghost-300"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Category browsing */}
      {!hasSearched && (
        <div className="mb-10">
          <p className="text-ghost-500 text-xs uppercase tracking-wider mb-3">
            Browse by category
          </p>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const style = CATEGORY_COLORS[cat] || '';

              return (
                <Link
                  key={cat}
                  href={`/category/${encodeURIComponent(cat)}`}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${style || 'text-ghost-400 border-white/10 hover:border-white/20'}`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 size={24} className="animate-spin text-violet-400" />
        </div>
      )}

      {/* Search Results */}
      {!isLoading && hasSearched && (
        <div className="space-y-4">

          {posts.length === 0 ? (
            <div className="text-center py-12 text-ghost-500">
              <p>No thoughts found for "{query}"</p>
              <p className="text-sm mt-2">Try another keyword</p>
            </div>
          ) : (
            <>
              <p className="text-ghost-500 text-sm">
                {posts.length} thoughts found
              </p>

              {posts.map((post) => (
                <PostCard key={post.post_id} post={post} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}