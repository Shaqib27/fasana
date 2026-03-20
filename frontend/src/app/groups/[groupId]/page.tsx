'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { groupService, Group } from '@/services/groupService';
import { api } from '@/services/api';
import { Post } from '@/types/post';
import PostCard from '@/components/post/PostCard';
import { Users, ArrowLeft, Loader2, Link as LinkIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function GroupPage() {

    const { groupId } = useParams<{ groupId: string }>();
    const router = useRouter();

    const [group, setGroup] = useState<Group | null>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [joining, setJoining] = useState(false);
    const [isLoadingGroup, setIsLoadingGroup] = useState(true);
    const [isMember, setIsMember] = useState(false);

    const { user } = useAuth();

    useEffect(() => {
        if (groupId) {
            loadGroup();
            loadPosts();
            checkMembership();
        }
    }, [groupId]);

    /* ───────── Check Membership ───────── */
    const checkMembership = async () => {
        try {
            const myGroups = await groupService.getMyGroups();
            const member = myGroups.some(g => g.group_id === groupId);
            setIsMember(member);
        } catch (err) {
            console.error("Membership check failed", err);
        }
    };

    /* ───────── Load Group ───────── */
    const loadGroup = async () => {
        try {
            const group = await groupService.getGroupById(groupId);
            setGroup(group);
        } catch (err: any) {

            if (err?.response?.status === 403) {
                router.push('/groups');
            }

            console.error('Failed to load group', err);

        } finally {
            setIsLoadingGroup(false);
        }
    };

    /* ───────── Load Posts ───────── */
    const loadPosts = async () => {
        try {
            const res = await api.get(`/groups/${groupId}/posts?page=1`);
            setPosts(res.data.posts);
        } catch (err) {
            console.error('Failed to load posts', err);
        } finally {
            setIsLoading(false);
        }
    };

    /* ───────── Join Group ───────── */
    const handleJoin = async () => {
        try {
            setJoining(true);
            await groupService.joinGroup(groupId);
            setIsMember(true);
            await loadGroup();
        } catch (err) {
            console.error('Join failed', err);
        } finally {
            setJoining(false);
        }
    };

    /* ───────── Leave Group ───────── */
    const handleLeave = async () => {
        try {
            await groupService.leaveGroup(groupId);
            router.push('/groups');
        } catch (err) {
            console.error('Leave failed', err);
        }
    };

    /* ───────── Copy Invite Link ───────── */
    const copyInviteLink = () => {
        if (!group?.invite_code) return;

        const link = `${window.location.origin}/groups/join/${group.invite_code}`;
        navigator.clipboard.writeText(link);
        alert("Invite link copied!");
    };

    if (isLoading || isLoadingGroup) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-violet-400" size={28} />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">

            {/* Header */}
            <div className="flex items-start gap-3 mb-8">

                <Link
                    href="/groups"
                    className="p-2 rounded-xl border border-white/10 hover:border-white/20 text-ghost-400 hover:text-ghost-200 transition"
                >
                    <ArrowLeft size={18} />
                </Link>

                <div className="flex-1">

                    <div className="flex items-center gap-2 text-ghost-500 text-sm">
                        <Users size={14} />
                        <span>Community</span>
                    </div>

                    <h1 className="font-display text-3xl font-bold text-ghost-100">
                        {group?.name}
                    </h1>

                    {group?.description && (
                        <p className="text-ghost-500 text-sm mt-1">
                            {group.description}
                        </p>
                    )}

                    <div className="flex items-center gap-2 mt-2 text-xs text-ghost-500">
                        <Users size={12} />
                        {group?.members_count} members
                    </div>

                </div>

                {/* Buttons */}
                <div className="flex gap-2">

                    {/* MEMBER → SHOW LEAVE */}
                    {isMember && (
                        <button
                            onClick={handleLeave}
                            className="px-4 py-2 rounded-xl border border-red-500/30 text-sm text-red-400 hover:bg-red-500/10 transition"
                        >
                            Leave
                        </button>
                    )}

                    {/* PUBLIC GROUP JOIN */}
                    {!isMember && group?.type === "public" && (
                        <button
                            onClick={handleJoin}
                            disabled={joining}
                            className="px-4 py-2 rounded-xl border border-white/10 text-sm text-ghost-300 hover:text-white hover:border-white/20 transition"
                        >
                            {joining ? 'Joining...' : 'Join'}
                        </button>
                    )}

                    {/* PRIVATE GROUP (NOT MEMBER) */}
                    {!isMember && group?.type === "invite" && (
                        <span className="px-3 py-2 rounded-xl border border-violet-500/30 text-violet-400 text-xs flex items-center gap-1">
                            🔒 Invite Only
                        </span>
                    )}

                    {/* PRIVATE GROUP CREATOR */}
                    {group?.type === "invite" &&
                        group?.creator_id === user?.user_id &&
                        group?.invite_code && (
                            <button
                                onClick={copyInviteLink}
                                className="px-3 py-2 rounded-xl border border-white/10 text-ghost-400 hover:text-white hover:border-white/20 transition flex items-center gap-1"
                            >
                                <LinkIcon size={16} />
                                Invite
                            </button>
                        )}

                </div>

            </div>

            {/* Create Post */}
            <div className="mb-6">

                {isMember ? (
                    <Link
                        href={`/groups/${groupId}/create`}
                        className="block w-full text-center py-3 rounded-xl border border-white/10 text-sm text-ghost-400 hover:text-ghost-200 hover:border-white/20 transition"
                    >
                        Share something with the group
                    </Link>
                ) : (
                    <div className="text-center py-3 text-sm text-ghost-500 border border-white/10 rounded-xl">
                        Join group to post
                    </div>
                )}

            </div>

            {/* Posts */}
            <div className="space-y-4">

                {posts.length === 0 && (
                    <div className="text-center py-16 text-ghost-500">
                        <p>No posts in this group yet.</p>
                        <p className="text-sm mt-2">Be the first to share something.</p>
                    </div>
                )}

                {posts.map((post) => (
                    <PostCard key={post.post_id} post={post} />
                ))}

            </div>

        </div>
    );
}