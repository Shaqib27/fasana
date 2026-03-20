'use client';

import { useState, useEffect } from 'react';
import { Comment } from '@/types/comment';
import { commentService } from '@/services/commentService';
import { useAuth } from '@/context/AuthContext';
import { formatRelativeTime } from '@/utils/formatDate';
import { Send } from 'lucide-react';

interface CommentsProps {
  postId: string;
}

export default function Comments({ postId }: CommentsProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    setIsLoading(true);
    try {
      const res = await commentService.getComments(postId);
      setComments(res.comments);
    } catch (err) {
      console.error("Fetch comments error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ FIXED SUBMIT FUNCTION
  const handleSubmit = async () => {
    if (!text.trim()) return;

    if (!user) {
      console.log("User not logged in");
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const newComment = await commentService.addComment(postId, text.trim());

      setComments(prev => [...prev, newComment]);
      setText('');
    } catch (err) {
      console.error("Comment error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">

      {/* Title */}
      <h3 className="text-sm font-semibold text-ghost-300 uppercase tracking-wider">
        {comments.length} Comments
      </h3>

      {/* Comment Form */}
      {user ? (
        <div className="flex gap-3">
          <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gradient-to-br from-violet-500/60 to-purple-800/60 flex items-center justify-center text-xs font-bold text-violet-200">
            {user.anonymous_name.charAt(0)}
          </div>

          <div className="flex-1 flex gap-2">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Share your thoughts..."
              maxLength={300}
              className="flex-1 bg-void-700/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-ghost-200 placeholder:text-ghost-600 focus:border-violet-500/50 transition-all"
            />

            {/* ✅ FIXED BUTTON */}
            <button
              onClick={handleSubmit}
              disabled={!text.trim() || isSubmitting}
              className="px-3 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 rounded-xl text-white transition-colors"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      ) : (
        <p className="text-ghost-500 text-sm italic">
          Sign in to leave a comment
        </p>
      )}

      {/* Comments list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="shimmer h-16 rounded-xl" />
          ))}
        </div>
      ) : (
        // ✅ SCROLLABLE SECTION
        <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
          {comments.map(comment => (
            <div key={comment.comment_id} className="flex gap-3 animate-fade-in">
              <div className="w-7 h-7 flex-shrink-0 rounded-full bg-void-600 flex items-center justify-center text-xs font-bold text-ghost-400">
                {comment.anonymous_name.charAt(0)}
              </div>

              <div className="flex-1 bg-void-700/40 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-ghost-300">
                    {comment.anonymous_name}
                  </span>
                  <span className="text-xs text-ghost-600">
                    {formatRelativeTime(comment.created_at)}
                  </span>
                </div>

                <p className="text-sm text-ghost-200">
                  {comment.comment_text}
                </p>
              </div>
            </div>
          ))}

          {comments.length === 0 && (
            <p className="text-ghost-600 text-sm text-center py-4">
              No comments yet. Be the first to share your thoughts.
            </p>
          )}
        </div>
      )}
    </div>
  );
}