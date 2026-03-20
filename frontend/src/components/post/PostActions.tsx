'use client';

import { useEffect, useState } from 'react';
import { Post } from '@/types/post';
import { reactionService } from '@/services/reactionService';
import { useAuth } from '@/context/AuthContext';
import { Heart, Lightbulb, Handshake } from 'lucide-react';

interface PostActionsProps {
  post: Post;
  onReaction?: (postId: string, type: string) => void;
}

const reactions = [
  { type: 'like', icon: Heart, label: 'Like', activeColor: 'text-pink-400' },
  { type: 'insightful', icon: Lightbulb, label: 'Insightful', activeColor: 'text-yellow-400' },
  { type: 'relatable', icon: Handshake, label: 'Relatable', activeColor: 'text-blue-400' },
];

export default function PostActions({ post, onReaction }: PostActionsProps) {
  const { user, refreshUser } = useAuth();
  const [localReaction, setLocalReaction] = useState<string | null>(post.user_reaction || null);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [isLoading, setIsLoading] = useState(false);

  // ✅ ADD HERE
  useEffect(() => {
    setLikesCount(post.likes_count);
    setLocalReaction(post.user_reaction || null);
  }, [post]);


  const handleReaction = async (type: string) => {
    if (!user || isLoading) return;
    setIsLoading(true);

    try {
      const res = await reactionService.addReaction(post.post_id, type);

      if (res.action === 'removed') {
        // only decrease if previous was like
        if (localReaction === 'like') {
          setLikesCount(prev => Math.max(prev - 1, 0));
        }
        setLocalReaction(null);

      } else if (res.action === 'added') {
        // only increase if new is like
        if (type === 'like') {
          setLikesCount(prev => prev + 1);
        }
        setLocalReaction(type);

      } else if (res.action === 'updated') {
        // switching reactions
        if (localReaction === 'like' && type !== 'like') {
          setLikesCount(prev => Math.max(prev - 1, 0));
        }

        if (localReaction !== 'like' && type === 'like') {
          setLikesCount(prev => prev + 1);
        }

        setLocalReaction(type);
      }

      onReaction?.(post.post_id, type);
      await refreshUser();

    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {reactions.map(({ type, icon: Icon, label, activeColor }) => {
        const isActive = localReaction === type;
        return (
          <button
            key={type}
            onClick={() => handleReaction(type)}
            disabled={!user || isLoading}
            className={`reaction-btn flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${isActive
              ? `${activeColor} bg-white/5`
              : 'text-ghost-500 hover:text-ghost-300 hover:bg-white/5'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            title={label}
          >
            <Icon size={13} className={isActive ? 'fill-current' : ''} />
            {type === 'like' && <span>{likesCount}</span>}
          </button>
        );
      })}
    </div>
  );
}
