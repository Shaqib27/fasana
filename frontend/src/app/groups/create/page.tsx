'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { groupService } from '@/services/groupService';
import { Users, ArrowLeft, Loader2, Lock } from 'lucide-react';
import Link from 'next/link';

export default function CreateGroupPage() {
    const router = useRouter();

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState<'public' | 'invite'>('public');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');


    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            setError('Group name is required');
            return;
        }

        try {
            setIsSubmitting(true);
            setError('');

            const group = await groupService.createGroup({
                name,
                description,
                type
            });

            router.push(`/groups/${group.group_id}`);
        } catch (err) {
            console.error(err);
            setError('Failed to create group');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">

            {/* Header */}
            <div className="flex items-center gap-3 mb-8">

                <Link
                    href="/groups"
                    className="p-2 rounded-xl border border-white/10 hover:border-white/20 text-ghost-400 hover:text-ghost-200 transition"
                >
                    <ArrowLeft size={18} />
                </Link>

                <div>
                    <div className="flex items-center gap-2 text-ghost-500 text-sm">
                        <Users size={14} />
                        <span>Communities</span>
                    </div>

                    <h1 className="font-display text-3xl font-bold text-ghost-100">
                        Create Group
                    </h1>
                </div>

            </div>

            {/* Form Card */}
            <form
                onSubmit={handleCreate}
                className="bg-void-800/60 border border-white/5 rounded-2xl p-6 space-y-6"
            >

                {/* Group Name */}
                <div>
                    <label className="block text-sm text-ghost-400 mb-2">
                        Group Name
                    </label>

                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Example: College Confessions"
                        className="w-full bg-void-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-ghost-200 placeholder:text-ghost-600 focus:outline-none focus:border-violet-500 transition"
                    />
                </div>

                {/* Description */}
                <div>
                    <label className="block text-sm text-ghost-400 mb-2">
                        Description
                    </label>

                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe what this group is about..."
                        rows={3}
                        className="w-full bg-void-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-ghost-200 placeholder:text-ghost-600 focus:outline-none focus:border-violet-500 transition"
                    />
                </div>

                {/* Group Type */}
                <div>
                    <label className="block text-sm text-ghost-400 mb-3">
                        Group Type
                    </label>

                    <div className="flex gap-4">

                        <button
                            type="button"
                            onClick={() => setType('public')}
                            className={`px-4 py-2 rounded-xl text-sm border transition ${type === 'public'
                                ? 'border-violet-500 text-violet-400'
                                : 'border-white/10 text-ghost-400 hover:border-white/20'
                                }`}
                        >
                            Public
                        </button>

                        <button
                            type="button"
                            onClick={() => setType('invite')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm border transition ${type === 'invite'
                                    ? 'border-violet-500 text-violet-400'
                                    : 'border-white/10 text-ghost-400 hover:border-white/20'
                                }`}
                        >
                            <Lock size={14} />
                            Invite Only
                        </button>

                    </div>
                </div>

                {/* Error */}
                {error && (
                    <p className="text-sm text-red-400">
                        {error}
                    </p>
                )}

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 size={16} className="animate-spin" />
                            Creating...
                        </>
                    ) : (
                        'Create Group'
                    )}
                </button>

            </form>

        </div>
    );
}