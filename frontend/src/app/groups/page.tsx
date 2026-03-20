'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { groupService, Group } from '@/services/groupService';
import { Users, Plus, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function GroupsPage() {

    const [groups, setGroups] = useState<Group[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [joiningGroup, setJoiningGroup] = useState<string | null>(null);
    const [myGroups, setMyGroups] = useState<Group[]>([]);
    const [activeTab, setActiveTab] = useState<'my' | 'explore'>('my');

    const { user } = useAuth();

    useEffect(() => {
        loadGroups();
        loadMyGroups();
    }, []);

    const loadMyGroups = async () => {
        try {
            const res = await groupService.getMyGroups();
            setMyGroups(res);
        } catch (err) {
            console.error(err);
        }
    };

    const loadGroups = async () => {
        try {
            const res = await groupService.getExploreGroups(); // changed
            setGroups(res);
        } catch (err) {
            console.error('Failed to load groups', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleJoin = async (groupId: string) => {
        try {
            setJoiningGroup(groupId);
            await groupService.joinGroup(groupId);
            await loadGroups();
            await loadMyGroups();
        } catch (err) {
            console.error('Join failed', err);
        } finally {
            setJoiningGroup(null);
        }
    };

    const copyInviteLink = (inviteCode?: string) => {
        if (!inviteCode) return;

        const link = `${window.location.origin}/groups/join/${inviteCode}`;
        navigator.clipboard.writeText(link);
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">

            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <div className="flex items-center gap-2 text-ghost-500 text-sm mb-2">
                        <Users size={14} />
                        <span>Communities</span>
                    </div>

                    <h1 className="font-display text-3xl font-bold text-ghost-100">
                        Groups
                    </h1>
                </div>

                <Link
                    href="/groups/create"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm transition-all"
                >
                    <Plus size={16} />
                    Create
                </Link>
            </div>

            {/* Tabs */}
            <div className="flex gap-3 mb-6">
                <button
                    onClick={() => setActiveTab('my')}
                    className={`px-4 py-2 text-sm rounded-xl border transition ${activeTab === 'my'
                            ? 'bg-violet-600 text-white border-violet-600'
                            : 'border-white/10 text-ghost-400 hover:border-white/20'
                        }`}
                >
                    My Groups
                </button>

                <button
                    onClick={() => setActiveTab('explore')}
                    className={`px-4 py-2 text-sm rounded-xl border transition ${activeTab === 'explore'
                            ? 'bg-violet-600 text-white border-violet-600'
                            : 'border-white/10 text-ghost-400 hover:border-white/20'
                        }`}
                >
                    Explore
                </button>
            </div>

            {/* Loading */}
            {isLoading && (
                <div className="flex justify-center py-16">
                    <Loader2 className="animate-spin text-violet-400" size={28} />
                </div>
            )}

            {/* ================= MY GROUPS ================= */}

            {activeTab === "my" && myGroups.length > 0 && (
                <>
                    <h2 className="text-sm text-ghost-400 mb-3 mt-2">My Groups</h2>

                    <div className="space-y-3 mb-8">
                        {myGroups.map(group => (
                            <Link
                                key={group.group_id}
                                href={`/groups/${group.group_id}`}
                                className="block p-4 rounded-xl border border-white/10 hover:border-white/20 transition"
                            >
                                <div className="text-ghost-200 font-medium">
                                    {group.name}
                                </div>

                                <div className="text-xs text-ghost-500">
                                    {group.members_count} members
                                </div>
                            </Link>
                        ))}
                    </div>
                </>
            )}

            {/* ================= EXPLORE GROUPS ================= */}

            {activeTab === "explore" && !isLoading && (
                <div className="space-y-4">

                    {groups.length === 0 && (
                        <div className="text-center py-16 text-ghost-500">
                            <p>No groups yet</p>
                            <p className="text-sm mt-2">Be the first to create one</p>
                        </div>
                    )}

                    {groups.map((group) => {

                        const isMember = myGroups.some(
                            g => g.group_id === group.group_id
                        );

                        return (
                            <div
                                key={group.group_id}
                                className="bg-void-800/60 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all"
                            >
                                <div className="flex justify-between items-start gap-4">

                                    <div className="flex-1">
                                        <h2 className="text-lg font-semibold text-ghost-100">
                                            {group.name}
                                        </h2>

                                        {group.description && (
                                            <p className="text-sm text-ghost-500 mt-1">
                                                {group.description}
                                            </p>
                                        )}

                                        <div className="flex items-center gap-2 mt-3 text-xs text-ghost-500">
                                            <Users size={12} />
                                            {group.members_count} members
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">

                                        {isMember && (
                                            <span className="text-xs text-ghost-500">
                                                Joined
                                            </span>
                                        )}

                                        {!isMember && group.type === "public" && (
                                            <button
                                                onClick={() => handleJoin(group.group_id)}
                                                disabled={joiningGroup === group.group_id}
                                                className="px-4 py-1.5 text-xs rounded-xl border border-white/10 text-ghost-300 hover:border-white/20 hover:text-white transition-all"
                                            >
                                                {joiningGroup === group.group_id ? "Joining..." : "Join"}
                                            </button>
                                        )}

                                        {group.type === "invite" && (
                                            <span className="px-3 py-1.5 text-xs rounded-xl border border-violet-500/30 text-violet-400">
                                                🔒 Invite Only
                                            </span>
                                        )}

                                        {group.type === "invite" &&
                                            group.invite_code &&
                                            user &&
                                            group.creator_id === user.user_id && (
                                                <button
                                                    onClick={() => copyInviteLink(group.invite_code)}
                                                    className="px-3 py-1.5 text-xs rounded-xl bg-violet-600 text-white hover:bg-violet-500"
                                                >
                                                    Copy Link
                                                </button>
                                            )}

                                    </div>

                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

        </div>
    );
}