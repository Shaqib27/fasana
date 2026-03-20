import { api } from "./api";

export interface Group {
    group_id: string;
    name: string;
    description?: string;
    members_count: number;
    type: "public" | "invite";
    invite_code?: string;
    creator_id?: string;
}

export interface CreateGroupPayload {
    name: string;
    description?: string;
    type: "public" | "invite";
}

export const groupService = {

    async createGroup(data: CreateGroupPayload): Promise<Group> {
        const res = await api.post("/groups", data);
        return res.data;
    },

    async getMyGroups(): Promise<Group[]> {
        const res = await api.get("/groups/me");
        return res.data.groups;
    },

    async getExploreGroups(): Promise<Group[]> {
        const res = await api.get("/groups/explore");
        return res.data.groups;
    },

    async getGroupById(groupId: string): Promise<Group> {
        const res = await api.get(`/groups/${groupId}`);
        return res.data;
    },

    async joinGroup(groupId: string) {
        const res = await api.post(`/groups/${groupId}/join`);
        return res.data;
    },

    async joinByInvite(inviteCode: string) {
        const res = await api.post(`/groups/join/${inviteCode}`);
        return res.data;
    },

    async getGroupPosts(groupId: string, page = 1) {
        const res = await api.get(`/groups/${groupId}/posts?page=${page}`);
        return res.data;
    },

    async leaveGroup(groupId: string) {
        const res = await api.post(`/groups/${groupId}/leave`);
        return res.data;
    }

};