import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Card, CardActions, CardContent, CardHeader, Collapse, Dialog, DialogActions, DialogTitle, IconButton, Typography } from '@mui/material';
import Favorite from '@mui/icons-material/Favorite';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutline from '@mui/icons-material/ChatBubbleOutline';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/time';
import Avatar from './Avatar';
import CommentSection from './CommentSection';

export default function PostCard({ post, onChange, onDelete }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const liking = useRef(false);
  const liked = Boolean(user) && post.likes.some((l) => l.userId === user._id);

  const setLike = (p, value) => {
    const others = p.likes.filter((l) => l.userId !== user._id);
    const likes = value ? [...others, { userId: user._id, username: user.username }] : others;
    return { ...p, likes, likeCount: p.likeCount + (likes.length - p.likes.length) };
  };

  const toggleLike = async () => {
    if (!user) {
      toast('Log in to like posts');
      return navigate('/login');
    }
    if (liking.current) return; // one request at a time, so quick taps cannot cross
    liking.current = true;
    onChange((p) => setLike(p, !liked));
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      onChange((p) => ({ ...setLike(p, data.liked), likeCount: data.likeCount }));
    } catch (err) {
      onChange((p) => setLike(p, liked)); // rollback
      toast.error(errorMessage(err));
    } finally {
      liking.current = false;
    }
  };

  const remove = async () => {
    setConfirm(false);
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete(post._id);
      toast.success('Post deleted');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Card component="article">
      <CardHeader
        avatar={<Avatar name={post.author.username} />}
        title={post.author.username}
        subheader={timeAgo(post.createdAt)}
        titleTypographyProps={{ fontWeight: 700 }}
      />
      {(post.text || post.imageUrl) && (
        <CardContent sx={{ pt: 0 }}>
          {post.text && <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</Typography>}
          {post.imageUrl && (
            <Box component="img" src={post.imageUrl} alt={`Image posted by ${post.author.username}`} loading="lazy"
              sx={{ display: 'block', width: '100%', maxHeight: 520, objectFit: 'cover', borderRadius: 1, mt: post.text ? 1.5 : 0 }} />
          )}
        </CardContent>
      )}
      <CardActions>
        <Button color={liked ? 'error' : 'inherit'} startIcon={liked ? <Favorite /> : <FavoriteBorder />} onClick={toggleLike}
          aria-pressed={liked} aria-label={`Like, ${post.likeCount} likes`}
          title={post.likes.map((l) => l.username).join(', ')}>
          {post.likeCount}
        </Button>
        <Button color="inherit" startIcon={<ChatBubbleOutline />} onClick={() => setOpen(!open)}
          aria-expanded={open} aria-label={`Comments, ${post.commentCount}`}>
          {post.commentCount}
        </Button>
        <Box flex={1} />
        {user?._id === post.author.userId && (
          <IconButton aria-label="Delete post" onClick={() => setConfirm(true)}><DeleteOutline /></IconButton>
        )}
      </CardActions>
      <Collapse in={open} unmountOnExit>
        <CommentSection post={post} onChange={onChange} />
      </Collapse>
      <Dialog open={confirm} onClose={() => setConfirm(false)}>
        <DialogTitle>Delete this post?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setConfirm(false)}>Cancel</Button>
          <Button color="error" onClick={remove}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
