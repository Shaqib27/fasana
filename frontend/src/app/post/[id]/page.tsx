'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Post } from '@/types/post';
import { postService } from '@/services/postService';
import { reportService } from '@/services/reactionService';
import PostCard from '@/components/post/PostCard';
import Comments from '@/components/comment/CommentList';
import { ArrowLeft, Flag, X } from 'lucide-react';

const REPORT_REASONS = ['Hate speech', 'Harassment', 'Explicit content', 'Spam', 'Illegal activity'];

export default function PostDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  useEffect(() => {
    if (id) {
      fetchPost();
    }
  }, [id]);

  const fetchPost = async () => {
    if (!id) return;
    try {
      const data = await postService.getPost(id);
      setPost(data);
    } catch {
      router.push('/feed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReport = async () => {
    if (!reportReason || !post) return;
    try {
      await reportService.reportPost(post.post_id, reportReason);
      setReportSent(true);
      setTimeout(() => setShowReport(false), 2000);
    } catch { }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
        <div className="shimmer h-48 rounded-2xl" />
        <div className="shimmer h-64 rounded-2xl" />
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-ghost-500 hover:text-ghost-300 transition-colors mb-6 text-sm"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <PostCard post={post} showFull />

      <div className="mt-2 flex justify-end">
        <button
          onClick={() => setShowReport(true)}
          className="flex items-center gap-1.5 text-ghost-600 hover:text-orange-400 transition-colors text-xs"
        >
          <Flag size={12} />
          Report
        </button>
      </div>

      {/* Report Modal */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-void-800 border border-white/10 rounded-2xl p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-ghost-200">Report Post</h3>
              <button onClick={() => setShowReport(false)}>
                <X size={16} className="text-ghost-500 hover:text-ghost-300" />
              </button>
            </div>

            {reportSent ? (
              <p className="text-green-400 text-sm text-center py-4">Report submitted. Thank you.</p>
            ) : (
              <>
                <div className="space-y-2 mb-4">
                  {REPORT_REASONS.map(reason => (
                    <button
                      key={reason}
                      onClick={() => setReportReason(reason)}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-all ${reportReason === reason
                        ? 'bg-orange-500/15 border border-orange-500/30 text-orange-300'
                        : 'bg-void-700/50 hover:bg-void-700 text-ghost-400'
                        }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleReport}
                  disabled={!reportReason}
                  className="w-full py-3 bg-orange-600 hover:bg-orange-500 disabled:opacity-40 rounded-xl text-white text-sm font-medium transition-all"
                >
                  Submit Report
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Comments section */}
      <div className="mt-8 pt-8 border-t border-white/5">
        <Comments postId={post.post_id} />
      </div>
    </div>
  );
}
