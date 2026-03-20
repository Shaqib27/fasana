'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/services/api";
import { Post } from "@/types/post";
import PostCard from "@/components/post/PostCard";
import { Feather, Heart, Star, Calendar, Shield } from "lucide-react";
import { formatFullDate } from "@/utils/formatDate";

export default function UserProfilePage() {

    const { id } = useParams();

    const [reputation, setReputation] = useState(0);
    const [posts, setPosts] = useState<Post[]>([]);
    const [userName, setUserName] = useState("");
    const [likes, setLikes] = useState(0);
    const [level, setLevel] = useState("");
    const [joined, setJoined] = useState("");

    useEffect(() => {
        if (id) {
            loadUserPosts();
            loadReputation();
        }
    }, [id]);

    // Load reputation
    const loadReputation = async () => {
        try {
            const res = await api.get(`/api/reputation/user/${id}`);

            setReputation(res.data.reputation_score);
            setLevel(res.data.level);

        } catch (err) {
            console.error(err);
        }
    };

    // Load user posts
    const loadUserPosts = async () => {
        try {

            const res = await api.get(`/api/posts/user/${id}`);

            const userPosts = res.data.posts;

            setPosts(userPosts);
            setLikes(res.data.total_likes || 0);

            if (userPosts.length > 0) {
                const user = userPosts[0];

                setUserName(user.anonymous_name);
                setJoined(user.created_at);
            }

        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // ✅ FIXED REFRESH FUNCTION
    // =========================
    const refreshProfile = async () => {
        try {
            await Promise.all([
                loadUserPosts(),
                loadReputation()
            ]);
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">

            {/* Profile Header */}
            <div className="rounded-2xl bg-gradient-to-br from-violet-900/30 to-void-800/60 border border-violet-500/20 p-8 mb-8">

                <div className="flex items-start gap-4 mb-6">

                    {/* Avatar */}
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-violet-900/50">
                        {userName?.charAt(0)}
                    </div>

                    <div className="flex-1">

                        <h1 className="font-display text-2xl font-bold text-ghost-100">
                            {userName}
                        </h1>

                        <div className="flex items-center gap-1.5 mt-1">
                            <Shield size={12} className="text-violet-400" />
                            <span className="text-xs text-ghost-500">
                                Fully anonymous identity
                            </span>
                        </div>

                    </div>

                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-4 mb-6">

                    <div className="text-center">
                        <Feather size={14} className="mx-auto text-violet-400 mb-1" />
                        <p className="text-2xl font-bold text-ghost-100">
                            {posts.length}
                        </p>
                        <p className="text-xs text-ghost-500">Thoughts</p>
                    </div>

                    <div className="text-center">
                        <Heart size={14} className="mx-auto text-pink-400 mb-1" />
                        <p className="text-2xl font-bold text-ghost-100">
                            {likes}
                        </p>
                        <p className="text-xs text-ghost-500">Likes</p>
                    </div>

                    <div className="text-center">
                        <Star size={14} className="mx-auto text-yellow-400 mb-1" />
                        <p className="text-2xl font-bold text-ghost-100">
                            {reputation}
                        </p>
                        <p className="text-xs text-ghost-500">Reputation</p>
                    </div>

                    <div className="text-center">
                        <Calendar size={14} className="mx-auto text-blue-400 mb-1" />
                        <p className="text-sm font-semibold text-ghost-200">
                            {joined ? formatFullDate(joined) : ""}
                        </p>
                        <p className="text-xs text-ghost-500">Joined</p>
                    </div>

                </div>

                {/* Reputation Level */}
                {level && (
                    <div className="text-center">
                        <span className="inline-flex items-center gap-1 text-sm px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                            ⭐ {level}
                        </span>
                    </div>
                )}

            </div>

            {/* User Posts */}
            <div className="space-y-4">

                {posts.length === 0 && (
                    <p className="text-ghost-600 text-sm text-center py-8">
                        This voice hasn't shared any thoughts yet.
                    </p>
                )}

                {posts.map(post => (
                    <PostCard
                        key={post.post_id + posts.length}
                        post={post}

                        // ✅ DELETE → remove + refresh stats
                        onDelete={async (id) => {
                            setPosts(prev => prev.filter(p => p.post_id !== id));
                            await refreshProfile(); // 🔥 important
                        }}

                        // ✅ EDIT → refresh profile
                        onUpdate={refreshProfile}
                    />
                ))}

            </div>

        </div>
    );
}