import { useState } from 'react';
import PageShell from '../../components/layout/PageShell';
import {
  useGetPostsQuery, useCreatePostMutation, useTogglePostLikeMutation, useCreateCommentMutation,
} from '../../services/api';

const FeedPage = () => {
  const { data, isLoading, refetch } = useGetPostsQuery();
  const [createPost] = useCreatePostMutation();
  const [toggleLike] = useTogglePostLikeMutation();
  const [createComment] = useCreateCommentMutation();
  const [content, setContent] = useState('');
  const [commentText, setCommentText] = useState({});

  const posts = data?.data?.posts || [];

  const handlePost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    await createPost({ content, type: 'text' });
    setContent('');
    refetch();
  };

  const handleComment = async (postId) => {
    const text = commentText[postId];
    if (!text?.trim()) return;
    await createComment({ postId, content: text });
    setCommentText({ ...commentText, [postId]: '' });
    refetch();
  };

  return (
    <PageShell title="Social Feed" subtitle="Campus announcements, posts, jobs, and referral stories.">
      <form onSubmit={handlePost} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share an update with campus..."
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--input)] p-4 text-sm text-[var(--text)] outline-none focus:border-indigo-500"
          rows={3}
        />
        <button type="submit" className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
          Post
        </button>
      </form>

      {isLoading && <p className="text-sm text-slate-500">Loading feed...</p>}

      <div className="space-y-4">
        {posts.map((post) => (
          <article key={post._id} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-[var(--heading)]">{post.author?.name}</p>
                <p className="text-xs text-[var(--muted)]">{new Date(post.createdAt).toLocaleString()}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-500">{post.type}</span>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-sm text-[var(--text)]">{post.content}</p>
            <div className="mt-4 flex gap-4 text-sm text-[var(--muted)]">
              <button type="button" onClick={() => toggleLike(post._id)} className="hover:text-indigo-600">
                {post.likedByMe ? '❤️' : '🤍'} {post.likesCount}
              </button>
              <span>💬 {post.commentsCount}</span>
            </div>
            <div className="mt-4 flex gap-2">
              <input
                value={commentText[post._id] || ''}
                onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })}
                placeholder="Write a comment..."
                className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-indigo-500"
              />
              <button type="button" onClick={() => handleComment(post._id)} className="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white">
                Comment
              </button>
            </div>
          </article>
        ))}
        {!isLoading && posts.length === 0 && (
          <p className="text-sm text-[var(--muted)]">No feed items yet. Create your first post above.</p>
        )}
      </div>
    </PageShell>
  );
};

export default FeedPage;
