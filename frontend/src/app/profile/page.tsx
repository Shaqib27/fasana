'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Post } from '@/types/post';
import { Reputation } from '@/types/reputation';
import { api } from '@/services/api';
import PostCard from '@/components/post/PostCard';
import { formatFullDate } from '@/utils/formatDate';
import { useRouter } from "next/navigation";
import {
  RefreshCw,
  Feather,
  Heart,
  Calendar,
  Hash,
  Loader2,
  Shield,
  Star,
  Settings
} from 'lucide-react';

export default function ProfilePage() {

  const { user, refreshUser, logout } = useAuth();

  const [posts, setPosts] = useState<Post[]>([]);
  const [reputation, setReputation] = useState<Reputation | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const [regenError, setRegenError] = useState('');
  const [regenSuccess, setRegenSuccess] = useState('');

  const [showSettings, setShowSettings] = useState(false);

  const settingsRef = useRef<HTMLDivElement | null>(null);

  const router = useRouter();

  useEffect(() => {
    if (user) {
      loadMyPosts();
      loadReputation();
    }
  }, [user]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setShowSettings(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const loadMyPosts = async () => {
    setIsLoading(true);

    try {
      const res = await api.get('/api/posts/feed?limit=50&sort=latest');

      const myPosts = res.data.posts.filter(
        (p: Post) => p.user_id === user?.user_id
      );

      setPosts(myPosts);
    } catch { }

    finally {
      setIsLoading(false);
    }
  };

  const loadReputation = async () => {
    try {
      const res = await api.get('/api/reputation/me');
      setReputation(res.data);
    } catch { }
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    setRegenError('');
    setRegenSuccess('');

    try {
      const res = await api.post('/api/auth/regenerate-username');

      // ✅ STEP 1: update UI instantly
      const updatedUser = {
        ...user!,
        anonymous_name: res.data.anonymous_name
      };

      // ✅ STEP 2: update localStorage
      localStorage.setItem('auth_user', JSON.stringify(updatedUser));

      // ✅ STEP 3: refresh context (safe sync)
      await refreshUser();

      setRegenSuccess(`New username: ${res.data.anonymous_name}`);

    } catch (err: any) {
      setRegenError(
        err.response?.data?.detail || 'Failed to regenerate username'
      );
    } finally {
      setIsRegenerating(false);
    }
  };

  if (!user)
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-ghost-500">
        Loading profile...
      </div>
    );

  return (

    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

      {/* Profile Header */}
      <div className="relative rounded-2xl bg-gradient-to-br from-violet-900/30 to-void-800/60 border border-violet-500/20 p-6 sm:p-8 mb-8">

        {/* Settings Button */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 text-ghost-500 hover:text-ghost-200 transition"
        >
          <Settings size={18} />
        </button>

        {/* Settings Dropdown */}
        {showSettings && (
          <div
            ref={settingsRef}
            className="absolute right-4 sm:right-5 top-12 w-48 sm:w-56 rounded-xl border border-violet-500/20 bg-void-900 shadow-lg overflow-hidden"
          >

            <button
              onClick={handleRegenerate}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-ghost-300 hover:bg-violet-500/10 transition">
              Change Username
            </button>

            <button
              onClick={() => {
                window.location.href = "/saved";
              }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-ghost-300 hover:bg-violet-500/10 transition"
            >
              Saved Posts
            </button>

            <div className="border-t border-violet-500/10 my-1"></div>

            <button
              onClick={handleRegenerate}
              disabled={isRegenerating}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-ghost-300 hover:bg-violet-500/10 transition disabled:opacity-50"
            >
              {isRegenerating ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <RefreshCw size={14} />
              )}

              Regenerate Username
            </button>

            {(regenError || regenSuccess) && (
              <div className="px-4 py-2 text-xs">
                {regenError && (
                  <p className="text-red-400">{regenError}</p>
                )}

                {regenSuccess && (
                  <p className="text-green-400">{regenSuccess}</p>
                )}

                <p className="text-ghost-600 mt-1">
                  Available once every 2 days
                </p>
              </div>
            )}

            <div className="border-t border-violet-500/10 my-1"></div>

            <button
              onClick={() => {
                logout();
                router.push("/");
              }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition">
              Logout
            </button>

          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-6 text-center sm:text-left">

          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-xl sm:text-2xl font-bold text-white shadow-lg shadow-violet-900/50">
            {user?.anonymous_name?.[0] || "?"}
          </div>

          <div className="flex-1">

            <h1 key={user?.anonymous_name} className="font-display text-xl sm:text-2xl font-bold text-ghost-100">
              {user?.anonymous_name}
            </h1>

            <div className="flex items-center justify-center sm:justify-start gap-1.5 mt-1">
              <Shield size={12} className="text-violet-400" />
              <span className="text-xs text-ghost-500">
                Fully anonymous identity
              </span>
            </div>

          </div>

        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">

          <div className="text-center">
            <Feather size={14} className="mx-auto text-violet-400 mb-1" />
            <p className="text-xl sm:text-2xl font-bold text-ghost-100">
              {user?.post_count}
            </p>
            <p className="text-xs text-ghost-500">Thoughts</p>
          </div>

          <div className="text-center">
            <Heart size={14} className="mx-auto text-pink-400 mb-1" />
            <p className="text-xl sm:text-2xl font-bold text-ghost-100">
              {user?.total_likes_received}
            </p>
            <p className="text-xs text-ghost-500">Likes</p>
          </div>

          <div className="text-center">
            <Star size={14} className="mx-auto text-yellow-400 mb-1" />
            <p className="text-xl sm:text-2xl font-bold text-ghost-100">
              {reputation?.reputation_score ?? 0}
            </p>
            <p className="text-xs text-ghost-500">Reputation</p>
          </div>

          <div className="text-center">
            <Calendar size={14} className="mx-auto text-blue-400 mb-1" />
            <p className="text-sm font-semibold text-ghost-200">
              {formatFullDate(user.created_at)}
            </p>
            <p className="text-xs text-ghost-500">Joined</p>
          </div>

        </div>

        {reputation && (
          <div className="text-center mb-4">
            <span className="inline-flex items-center gap-1 text-sm px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
              ⭐ {reputation.level}
            </span>
          </div>
        )}

      </div>

      {/* My Posts */}
      <h2 className="font-semibold text-ghost-300 mb-4 flex items-center gap-2">
        <Hash size={16} />
        Your Thoughts
      </h2>

      <div className="space-y-3 sm:space-y-4">

        {isLoading &&
          [...Array(3)].map((_, i) => (
            <div key={i} className="shimmer h-36 sm:h-40 rounded-2xl" />
          ))}

        {!isLoading && posts.length === 0 && (
          <p className="text-ghost-600 text-sm text-center py-8">
            You haven't shared any thoughts yet.
          </p>
        )}

        {posts.map(post => (
          <PostCard key={post.post_id} post={post} />
        ))}

      </div>

    </div>
  );
}