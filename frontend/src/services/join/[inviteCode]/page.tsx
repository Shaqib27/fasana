'use client';

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { groupService } from "@/services/groupService";

export default function JoinGroupPage() {
    const { inviteCode } = useParams<{ inviteCode: string }>();
    const router = useRouter();

    useEffect(() => {
        async function join() {
            try {
                const res = await groupService.joinByInvite(inviteCode);
                router.push(`/groups/${res.group_id}`);
            } catch {
                alert("Invalid invite link");
                router.push("/groups");
            }
        }

        join();
    }, []);

    return (
        <div className="text-center py-20 text-ghost-400">
            Joining group...
        </div>
    );
}