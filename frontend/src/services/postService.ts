import { api } from './api';
import { Post, FeedResponse, SortOption } from '@/types/post';

export const postService = {
  async getFeed(page = 1, limit = 20, sort: SortOption = 'latest'): Promise<FeedResponse> {
    const res = await api.get(`/api/posts/feed?page=${page}&limit=${limit}&sort=${sort}`);
    return res.data;
  },

  async getTrending(page = 1, limit = 20): Promise<FeedResponse> {
    const res = await api.get(`/api/posts/trending?page=${page}&limit=${limit}`);
    return res.data;
  },

  async getByCategory(category: string, page = 1, limit = 20): Promise<FeedResponse> {
    const res = await api.get(`/api/posts/category/${encodeURIComponent(category)}?page=${page}&limit=${limit}`);
    return res.data;
  },

  async getPost(postId: string): Promise<Post> {
    const res = await api.get(`/api/posts/${postId}`);
    return res.data;
  },

  async createPost(data: FormData): Promise<Post> {
    const res = await api.post('/api/posts/create', data);
    return res.data;
  },

  async search(q: string, page = 1, limit = 20): Promise<FeedResponse> {
    const res = await api.get(`/api/posts/search?q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`);
    return res.data;
  },

  // UPDATE POST
  async updatePost(postId: string, content: string) {
    const res = await api.put(`/api/posts/${postId}`, { content });
    return res.data;
  },

  // DELETE POST
  async deletePost(postId: string) {
    const res = await api.delete(`/api/posts/${postId}`);
    return res.data;
  },

};
