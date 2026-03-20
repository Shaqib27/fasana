'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Post, CATEGORY_COLORS } from '@/types/post';
import PostActions from './PostActions';
import CommentSection from './CommentSection';
import { MessageCircle, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { postService } from '@/services/postService';

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';

dayjs.extend(relativeTime);
dayjs.extend(utc);

interface PostCardProps {
  post: Post;
  onReaction?: (postId: string, type: string) => void;
  showFull?: boolean;
  onDelete?: (postId: string) => void; // ✅ added
  onUpdate?: () => void; // ✅ added
}

export default function PostCard({ post, onReaction, showFull = false, onDelete, onUpdate }: PostCardProps) {

  const [showComments, setShowComments] = useState(false);
  const [commentCount, setCommentCount] = useState(post.comment_count);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  // ✅ NEW STATES
  const [isEditing, setIsEditing] = useState(false);
  const [newContent, setNewContent] = useState(post.content);

  const { user } = useAuth();
  const router = useRouter();

  const categoryStyle =
    CATEGORY_COLORS[post.category] ||
    'text-ghost-400 bg-ghost-400/10 border-ghost-400/20';

  const postLink = post.group_id
    ? `/groups/${post.group_id}/post/${post.post_id}`
    : `/post/${post.post_id}`;

  const handleCardClick = () => {
    if (!showFull) {
      router.push(postLink);
    }
  };

  // ======================
  // DELETE
  // ======================
  const handleDelete = async (e: any) => {
    // you can remove on one line to become instant delete 
    e.stopPropagation();
    try {
      await postService.deletePost(post.post_id);
      onDelete?.(post.post_id);
    } catch (err) {
      console.log(err);
    } finally {
      setShowDeleteConfirm(false);
    }
  };

  // ======================
  // UPDATE
  // ======================
  const handleUpdate = async (e: any) => {
    e.stopPropagation();

    try {
      await postService.updatePost(post.post_id, newContent);
      setIsEditing(false);
      onUpdate?.();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <article
      onClick={handleCardClick}
      className="post-card noise-overlay rounded-2xl bg-void-800/60 p-5 animate-fade-in cursor-pointer"
    >

      {/* Header */}
      <div className="flex items-start justify-between mb-3">

        <div className="flex items-center gap-2.5">

          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500/60 to-purple-800/60 flex items-center justify-center text-xs font-bold text-violet-200 border border-violet-500/20">
            {post.anonymous_name.charAt(0)}
          </div>

          <div>
            <h3 className="text-sm font-medium text-ghost-200 flex items-center gap-2">
              <Link
                href={`/user/${post.user_id}`}
                onClick={(e) => e.stopPropagation()}
                className="hover:text-violet-400 transition"
              >
                {post.anonymous_name}
              </Link>

              {post.level && (
                <span className="text-ghost-500 text-xs flex items-center gap-1">
                  ⭐ {post.level}
                </span>
              )}
            </h3>

            {post.group_name && (
              <Link
                href={`/groups/${post.group_id}`}
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-violet-400 hover:text-violet-300 transition"
              >
                📍 {post.group_name}
              </Link>
            )}

            <div className="flex items-center gap-1 text-ghost-500 text-xs">
              <Clock size={10} />
              <span>{dayjs.utc(post.created_at).local().fromNow()}</span>
            </div>
          </div>
        </div>

        {/* ======================
            EDIT / DELETE BUTTONS
        ====================== */}
        {user?.user_id === post.user_id && (
          <div
            className="flex gap-2 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsEditing(true)}
              className="text-blue-400 hover:text-blue-300"
            >
              Edit
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteConfirm(true);
              }}
              className="text-red-400 hover:text-red-300"
            >
              Delete
            </button>
          </div>
        )}

      </div>

      {/* Image */}
      {post.image_url && (
        <div className={`mb-4 overflow-hidden rounded-xl ${showFull ? '' : 'max-h-[220px]'}`}>
          <img
            src={`http://localhost:8000/${post.image_url}`}
            alt="post image"
            className={`w-full object-cover transition ${showFull ? 'max-h-[420px]' : 'max-h-[220px]'}`}
          />
        </div>
      )}

      {/* ======================
          CONTENT / EDIT MODE
      ====================== */}
      <div className="mb-4">

        {isEditing ? (
          <div>
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full p-2 rounded bg-void-700 text-white"
            />

            <div className="flex gap-2 mt-2">
              <button
                onClick={handleUpdate}
                className="text-green-400"
              >
                Save
              </button>

              <button
                onClick={() => setIsEditing(false)}
                className="text-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          showFull ? (
            <p className="text-ghost-200 leading-relaxed font-body text-[15px]">
              {post.content}
            </p>
          ) : (
            <p className="text-ghost-200 leading-relaxed font-body text-[15px] hover:text-ghost-100 transition-colors">
              {post.content.length > 280
                ? post.content.slice(0, 280) + '…'
                : post.content}
            </p>
          )
        )}

      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">

        <div onClick={(e) => e.stopPropagation()}>
          <PostActions post={post} onReaction={onReaction} />
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowComments(!showComments);
          }}
          className="flex items-center gap-1.5 text-ghost-500 hover:text-ghost-300 transition-colors text-sm"
        >
          <MessageCircle size={14} />
          <span>{commentCount}</span>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div
          className="mt-4 border-t border-white/10 pt-4"
          onClick={(e) => e.stopPropagation()}
        >
          <CommentSection
            postId={post.post_id}
            onNewComment={() => setCommentCount(prev => prev + 1)}
          />
        </div>
      )}


      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-void-800 border border-white/10 rounded-2xl p-6 w-full max-w-sm">

            <h3 className="text-ghost-200 font-semibold mb-2">
              Delete Post
            </h3>

            <p className="text-ghost-500 text-sm mb-4">
              Are you sure you want to delete this post? This action cannot be undone.
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-sm text-ghost-400 hover:text-ghost-200"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 text-white rounded-lg"
              >
                Delete
              </button>
            </div>

          </div>
        </div>
      )}
    </article>
  );
}