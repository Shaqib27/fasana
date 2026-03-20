'use client';

import { useEffect, useState, useRef } from "react";
import { api } from "@/services/api";
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

dayjs.extend(relativeTime);
dayjs.extend(utc);

export default function CommentSection({
    postId,
    onNewComment
}: {
    postId: string;
    onNewComment?: () => void;
}) {

    const [comments, setComments] = useState<any[]>([]);
    const [content, setContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const router = useRouter();
    const { user } = useAuth();

    const endRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        loadComments();
    }, [postId]);

    // ✅ Auto scroll when comments update
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [comments]);

    const loadComments = async () => {
        try {
            const res = await api.get(`/api/comments/${postId}`);
            setComments(res.data.comments);
        } catch (err) {
            console.error("Load comments error:", err);
        }
    };

    const submitComment = async () => {
        if (!content.trim()) return;

        if (!user) {
            router.push("/login");
            return;
        }

        if (isSubmitting) return;

        setIsSubmitting(true);

        try {
            const res = await api.post("/api/comments", {
                post_id: postId,
                comment_text: content
            });

            // ✅ Instant UI update
            setComments(prev => [...prev, res.data]);
            onNewComment?.();
            setContent("");

        } catch (err) {
            console.error("Comment error:", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    // ✅ Enter key support
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            submitComment();
        }
    };

    return (
        <div className="mt-3">

            {/* ✅ Scrollable comments */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                {comments.map((c) => (
                    <div key={c.comment_id} className="bg-void-800 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium text-violet-400">
                                {c.anonymous_name}
                            </span>

                            <span className="text-xs text-ghost-500">
                                {dayjs.utc(c.created_at).local().fromNow()}
                            </span>
                        </div>

                        <p className="text-sm text-ghost-300">
                            {c.comment_text}
                        </p>
                    </div>
                ))}

                {/* ✅ Auto-scroll anchor */}
                <div ref={endRef} />
            </div>

            {/* ✅ Input section */}
            <div className="flex gap-2 mt-3">
                <input
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={user ? "Write a comment..." : "Login to comment..."}
                    disabled={!user}
                    className="flex-1 bg-void-700 px-3 py-2 rounded-lg text-sm disabled:opacity-50"
                />

                <button
                    onClick={submitComment}
                    disabled={!content.trim() || isSubmitting}
                    className="px-3 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 rounded-lg text-sm text-white transition"
                >
                    {isSubmitting ? "..." : "Send"}
                </button>
            </div>

        </div>
    );
}