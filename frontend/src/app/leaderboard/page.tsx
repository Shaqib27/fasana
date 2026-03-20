'use client';

import { useEffect, useState } from 'react';
import { getTopUsers } from '@/services/reputationService';
import { TopUser } from '@/types/reputation';
import { Trophy, Star, Crown, Medal } from 'lucide-react';

export default function LeaderboardPage() {
    const [users, setUsers] = useState<TopUser[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadLeaderboard();
    }, []);

    const loadLeaderboard = async () => {
        try {
            const res = await getTopUsers();
            setUsers(res.top_users);
        } catch (err) {
            console.error('Failed to load leaderboard');
        } finally {
            setLoading(false);
        }
    };

    const getRankIcon = (index: number) => {
        if (index === 0) return <Crown size={18} className="text-yellow-400" />;
        if (index === 1) return <Medal size={18} className="text-gray-300" />;
        if (index === 2) return <Medal size={18} className="text-orange-400" />;
        return <Star size={16} className="text-ghost-500" />;
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">

            {/* Header */}
            <div className="flex items-center gap-2 mb-6">
                <Trophy className="text-yellow-400" />
                <h1 className="text-xl font-bold text-ghost-100">Top Thinkers</h1>
            </div>

            {/* Loading */}
            {loading && (
                <p className="text-ghost-500 text-sm">Loading leaderboard...</p>
            )}

            {/* Leaderboard */}
            <div className="space-y-3">

                {users.map((user, index) => (
                    <div
                        key={index}
                        className="flex items-center justify-between p-4 rounded-xl bg-void-800/60 border border-ghost-700 hover:border-violet-500/30 transition"
                    >
                        {/* Left */}
                        <div className="flex items-center gap-3">

                            {/* Rank */}
                            <div className="flex items-center justify-center w-8">
                                {getRankIcon(index)}
                            </div>

                            {/* Avatar */}
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500/70 to-purple-700 flex items-center justify-center text-sm font-bold text-white">
                                {user.anonymous_name.charAt(0)}
                            </div>

                            {/* User Info */}
                            <div>
                                <p className="text-sm font-semibold text-ghost-200">
                                    {user.anonymous_name}
                                </p>
                                <p className="text-xs text-yellow-400">
                                    ⭐ {user.level}
                                </p>
                            </div>
                        </div>

                        {/* Reputation */}
                        <div className="text-right">
                            <p className="text-sm font-bold text-ghost-100">
                                {user.reputation_score}
                            </p>
                            <p className="text-xs text-ghost-500">
                                reputation
                            </p>
                        </div>

                    </div>
                ))}

                {!loading && users.length === 0 && (
                    <p className="text-ghost-500 text-sm">
                        No reputation data yet.
                    </p>
                )}

            </div>
        </div>
    );
}