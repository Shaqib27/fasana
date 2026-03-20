'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { postService } from '@/services/postService';
import { CATEGORIES, MOODS, CATEGORY_COLORS } from '@/types/post';
import { Feather, Send, Loader2, ImagePlus, X } from 'lucide-react';

const MOOD_EMOJI: Record<string, string> = {
  Happy: '😊', Sad: '😔', Anxious: '😰', Hopeful: '🌟',
  Angry: '😤', Peaceful: '😌', Confused: '🤔', Grateful: '🙏',
};

const PLACEHOLDERS = [
  "I've never told anyone this, but...",
  "The lesson I learned the hard way was...",
  "What nobody talks about is...",
  "I used to believe that...",
  "The moment everything changed was...",
];

export default function CreatePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [mood, setMood] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const placeholder = PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)];

  const searchParams = useSearchParams();
  const groupId = searchParams.get("group");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim() || !category) {
      setError("Field required");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("content", content.trim());
      formData.append("category", category);

      if (mood) {
        formData.append("mood_tag", mood);
      }

      if (image) {
        formData.append("image", image);
      }

      if (groupId) {
        formData.append("group_id", groupId);
      }

      // Debug check
      formData.forEach((value, key) => {
        console.log(key, value);
      });

      const post = await postService.createPost(formData);

      router.push(`/post/${post.post_id}`);

    } catch (err: any) {

      const msg =
        err?.response?.data?.detail?.[0]?.msg ||
        err?.response?.data?.detail ||
        "Failed to post.";

      setError(String(msg));

    } finally {
      setIsLoading(false);
    }
  };

  const charCount = content.length;
  const maxChars = 3500;
  const charPercent = (charCount / maxChars) * 100;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center">
            <Feather size={20} className="text-violet-400" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ghost-100">Share a Thought</h1>
        </div>
        {user && (
          <p className="text-ghost-500 text-sm ml-13">
            Posting as <span className="text-violet-400">{user.anonymous_name}</span>
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Content textarea */}
        <div className="relative">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={placeholder}
            maxLength={maxChars}
            rows={6}
            className="w-full bg-void-800/60 border border-white/10 rounded-2xl px-5 py-4 text-ghost-200 placeholder:text-ghost-600 resize-none text-[15px] leading-relaxed transition-all"
            required
          />
          {/* Char counter */}
          <div className="absolute bottom-4 right-4 flex items-center gap-2">
            <div className="relative w-6 h-6">
              <svg className="w-6 h-6 -rotate-90" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.05)" strokeWidth="2" fill="none" />
                <circle
                  cx="12" cy="12" r="10"
                  stroke={charPercent > 90 ? '#f87171' : charPercent > 70 ? '#fbbf24' : '#7c3aed'}
                  strokeWidth="2" fill="none"
                  strokeDasharray={`${2 * Math.PI * 10}`}
                  strokeDashoffset={`${2 * Math.PI * 10 * (1 - charPercent / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
              </svg>
            </div>
            <span className={`text-xs ${charPercent > 90 ? 'text-red-400' : 'text-ghost-600'}`}>
              {maxChars - charCount}
            </span>
          </div>
        </div>

        {/* Image Upload */}
        <div className="flex items-center gap-3">

          <label className="cursor-pointer flex items-center gap-2 text-sm text-ghost-400 hover:text-ghost-200">
            <ImagePlus size={18} />
            Add Image
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setImage(file);
              }}
            />
          </label>

          {image && (
            <button
              type="button"
              onClick={() => setImage(null)}
              className="text-red-400 hover:text-red-300"
            >
              <X size={16} />
            </button>
          )}

        </div>
        {image && (
          <div className="mt-3">
            <img
              src={URL.createObjectURL(image)}
              className="rounded-xl max-h-64 object-cover border border-white/10"
            />
          </div>
        )}

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-ghost-400 mb-3">
            Category <span className="text-red-400">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => {
              const colorClass = CATEGORY_COLORS[cat] || '';
              const isSelected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${isSelected
                    ? colorClass + ' scale-105'
                    : 'text-ghost-500 bg-void-700/40 border-white/5 hover:border-white/20'
                    }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mood */}
        <div>
          <label className="block text-sm font-medium text-ghost-400 mb-3">
            Mood <span className="text-ghost-600 text-xs">(optional)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {MOODS.map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setMood(mood === m ? '' : m)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${mood === m
                  ? 'bg-white/10 border-white/20 text-ghost-200 scale-105'
                  : 'text-ghost-500 bg-void-700/40 border-white/5 hover:border-white/20'
                  }`}
              >
                <span>{MOOD_EMOJI[m]}</span>
                {m}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!content.trim() || !category || isLoading}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-2xl text-white font-medium transition-all shadow-lg shadow-violet-900/40"
        >
          {isLoading ? (
            <><Loader2 size={16} className="animate-spin" /> Sharing...</>
          ) : (
            <><Send size={16} /> Share Anonymously</>
          )}
        </button>
      </form>
    </div>
  );
}
