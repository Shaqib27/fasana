import { api } from './api';
import { CommentsListResponse, Comment } from '@/types/comment';

export const commentService = {
  async getComments(postId: string): Promise<CommentsListResponse> {
    const res = await api.get(`/api/comments/${postId}`);
    return res.data;
  },

  async addComment(postId: string, comment_text: string): Promise<Comment> {
    const res = await api.post('/api/comments', { post_id: postId, comment_text });
    return res.data;
  },
};
