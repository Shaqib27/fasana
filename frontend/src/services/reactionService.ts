import { api } from './api';

export const reactionService = {
  async addReaction(postId: string, reaction_type: string) {
    const res = await api.post('/api/reactions/add', { post_id: postId, reaction_type });
    return res.data;
  },
};

export const reportService = {
  async reportPost(postId: string, reason: string) {
    const res = await api.post('/api/report', { post_id: postId, reason });
    return res.data;
  },
};
