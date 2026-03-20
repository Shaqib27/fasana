'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/services/api';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function CreateGroupPost() {

    const { groupId } = useParams<{ groupId: string }>();
    const router = useRouter();

    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        try {
            setLoading(true);

            const formData = new FormData();

            formData.append("content", content);
            formData.append("category", "group");
            formData.append("group_id", groupId);

            await api.post('/api/posts/create', formData);

            router.push(`/groups/${groupId}`);

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-10">

            {/* Header */}
            <div className="flex items-center gap-3 mb-8">

                <Link
                    href={`/groups/${groupId}`}
                    className="p-2 rounded-xl border border-white/10 hover:border-white/20 text-ghost-400 hover:text-ghost-200 transition"
                >
                    <ArrowLeft size={18} />
                </Link>

                <div>
                    <h1 className="font-display text-2xl font-bold text-ghost-100">
                        Share in Group
                    </h1>

                    <p className="text-sm text-ghost-500">
                        Your post will only appear inside this group
                    </p>
                </div>

            </div>

            {/* Post Card */}
            <div className="bg-void-800/60 border border-white/5 rounded-2xl p-6 backdrop-blur-xl">

                {/* Textarea */}
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={6}
                    placeholder="  Share something with the group..."
                    className="w-full bg-transparent resize-none outline-none text-ghost-200 placeholder-ghost-500 text-sm pl-2 pt-2 rounded-xl border border-white/10 focus:border-white/20 transition"
                />

                {/* Footer */}
                <div className="flex items-center justify-between mt-6">

                    <span className="text-xs text-ghost-500">
                        {content.length}/900
                    </span>

                    <button
                        onClick={handleSubmit}
                        disabled={loading || !content.trim()}
                        className="flex items-center gap-2 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm transition-all"
                    >

                        {loading && <Loader2 className="animate-spin" size={16} />}

                        {loading ? "Posting..." : "Post"}

                    </button>

                </div>

            </div>

        </div>
    );
}