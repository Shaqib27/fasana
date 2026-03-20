'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/services/api';
import { Loader2 } from 'lucide-react';
import { useAuth } from "@/context/AuthContext";

export default function JoinGroupPage() {

    const { code } = useParams();
    const router = useRouter();
    const { user, isLoading } = useAuth();

    useEffect(() => {

        // wait until auth state is known
        if (isLoading) return;

        // 🔴 If not logged in → redirect to login
        if (!user) {
            router.push(`/login?redirect=/groups/join/${code}`);
            return;
        }

        // ✅ If logged in → join group
        const join = async () => {
            try {
                const res = await api.post(`/groups/join/${code}`);

                // redirect to group page
                router.push(`/groups/${res.data.group_id}`);

            } catch (err) {
                console.error(err);
                alert("Invalid or expired invite link");
                router.push("/groups");
            }
        };

        join();

    }, [user, isLoading, code, router]);

    return (
        <div className="flex items-center justify-center h-screen">
            <Loader2 className="animate-spin text-violet-400" size={32} />
        </div>
    );
}