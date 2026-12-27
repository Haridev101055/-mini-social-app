import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, IconButton, Stack, TextField, Typography } from '@mui/material';
import Send from '@mui/icons-material/Send';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/time';
import Avatar from './Avatar';

export default function CommentSection({ post, onChange }) {
  const { user } = useAuth();
  const [text, setText] = useState('');

  const add = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    const tempId = `temp-${Date.now()}-${Math.random()}`;
    const temp = { _id: tempId, userId: user._id, username: user.username, text: value, createdAt: new Date().toISOString() };
    // Optimistic: show it now with a temporary id.
    onChange((p) => ({ ...p, comments: [...p.comments, temp], commentCount: p.commentCount + 1 }));
    setText('');
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { text: value });
      onChange((p) => ({ ...p, comments: p.comments.map((c) => (c._id === tempId ? data.comment : c)) }));
    } catch (err) {
      // Roll back and give the typed text back.
      onChange((p) => ({ ...p, comments: p.comments.filter((c) => c._id !== tempId), commentCount: p.commentCount - 1 }));
      setText((current) => current || value);
      toast.error(errorMessage(err));
    }
  };

  const remove = async (comment) => {
    onChange((p) => ({ ...p, comments: p.comments.filter((c) => c._id !== comment._id), commentCount: p.commentCount - 1 }));
    try {
      await api.delete(`/posts/${post._id}/comments/${comment._id}`);
    } catch (err) {
      onChange((p) => ({
        ...p,
        comments: [...p.comments, comment].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
        commentCount: p.commentCount + 1,
      }));
      toast.error(errorMessage(err));
    }
  };

  return (
    <Box px={2} pb={2}>
      <Stack spacing={1.5} mb={1.5}>
        {!post.comments.length && <Typography variant="body2" color="text.secondary">No comments yet.</Typography>}
        {post.comments.map((c) => (
          <Stack key={c._id} direction="row" spacing={1.5}>
            <Avatar name={c.username} size={28} />
            <Box flex={1} minWidth={0}>
              <Typography variant="body2">
                <b>{c.username}</b>{' '}
                <Typography component="span" variant="caption" color="text.secondary">{timeAgo(c.createdAt)}</Typography>
              </Typography>
              <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{c.text}</Typography>
            </Box>
            {user?._id === c.userId && !c._id.startsWith('temp-') && (
              <IconButton size="small" aria-label="Delete comment" onClick={() => remove(c)}>
                <DeleteOutline fontSize="small" />
              </IconButton>
            )}
          </Stack>
        ))}
      </Stack>
      {user ? (
        <Stack component="form" direction="row" spacing={1} onSubmit={add}>
          <TextField
            size="small" fullWidth placeholder="Write a comment" value={text}
            onChange={(e) => setText(e.target.value)}
            inputProps={{ maxLength: 300, 'aria-label': 'Write a comment' }}
          />
          <IconButton type="submit" color="primary" aria-label="Send comment" disabled={!text.trim()}><Send /></IconButton>
        </Stack>
      ) : (
        <Button component={Link} to="/login">Log in to comment</Button>
      )}
    </Box>
  );
}
