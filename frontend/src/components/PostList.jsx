import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Stack } from '@mui/material';
import api, { errorMessage } from '../api/axios';
import PostCard from './PostCard';
import FeedSkeleton from './FeedSkeleton';
import EmptyState from './EmptyState';
import Loader from './Loader';

// Shared by Feed and Profile: cursor pagination with infinite scroll.
export default function PostList({ author, empty, emptyContent }) {
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const cursor = useRef(null);
  const busy = useRef(false);
  const sentinel = useRef(null);

  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/posts', { params: { limit: 10, cursor: cursor.current || undefined, author } });
      cursor.current = data.nextCursor;
      setHasMore(data.hasMore);
      setPosts((prev) => [...prev, ...data.posts.filter((p) => !prev.some((x) => x._id === p._id))]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [author]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    // Stop auto-loading after an error, or a failing server would be hit in a loop.
    if (!hasMore || error || loading || !sentinel.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && load(), { rootMargin: '300px' });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore, error, loading, load]);

  const change = (id) => (update) => setPosts((prev) => prev.map((p) => (p._id === id ? update(p) : p)));
  const drop = (id) => setPosts((prev) => prev.filter((p) => p._id !== id));

  if (loading && !posts.length) return <FeedSkeleton />;

  return (
    <Stack spacing={2}>
      {posts.map((p) => <PostCard key={p._id} post={p} onChange={change(p._id)} onDelete={drop} />)}
      {!posts.length && !error && !hasMore && (emptyContent ?? <EmptyState {...empty} />)}
      {error && <Alert severity="error" action={<Button color="inherit" onClick={load}>Retry</Button>}>{error}</Alert>}
      {loading && <Loader />}
      {hasMore && !error && (
        <Box ref={sentinel} textAlign="center">
          {!loading && <Button onClick={load}>Load more</Button>}
        </Box>
      )}
    </Stack>
  );
}
