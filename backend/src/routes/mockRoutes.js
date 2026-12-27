const router = require('express').Router;
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');

const users = [];
const posts = [];

const auth = router();
const postsRoute = router();
const image = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }).single('image');

const id = () => `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10).padEnd(8, '0')}`;
const session = (user) => ({
  token: jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }),
  user,
});
const requireAuth = (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return res.status(401).json({ message: 'Please log in' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Log in again' });
  }
};

auth.post('/signup', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (username.length < 3 || username.length > 20) return res.status(400).json({ message: 'Username must be 3 to 20 characters' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (users.some((user) => user.email === email)) return res.status(409).json({ message: 'Email is already registered' });
  if (users.some((user) => user.username.toLowerCase() === username.toLowerCase())) return res.status(409).json({ message: 'Username is already taken' });
  const user = { _id: id(), username, email, password: await bcrypt.hash(password, 10), avatarColor: '#1976d2' };
  users.push(user);
  res.status(201).json(session({ _id: user._id, username: user.username, email: user.email, avatarColor: user.avatarColor }));
});

auth.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = users.find((item) => item.email === email);
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json(session({ _id: user._id, username: user.username, email: user.email, avatarColor: user.avatarColor }));
});

auth.get('/me', requireAuth, (req, res) => {
  const user = users.find((item) => item._id === req.user.id);
  if (!user) return res.status(401).json({ message: 'Account not found' });
  res.json({ _id: user._id, username: user.username, email: user.email, avatarColor: user.avatarColor });
});

postsRoute.get('/', (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  let filtered = [...posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || b._id.localeCompare(a._id));
  if (req.query.author) filtered = filtered.filter((post) => post.author.userId === req.query.author);
  if (req.query.cursor) {
    const [date, cursorId] = String(req.query.cursor).split('_');
    const cursorDate = new Date(date);
    if (Number.isNaN(cursorDate.getTime())) return res.status(400).json({ message: 'Invalid cursor' });
    filtered = filtered.filter((post) => new Date(post.createdAt) < cursorDate || (new Date(post.createdAt).getTime() === cursorDate.getTime() && post._id < cursorId));
  }
  const page = filtered.slice(0, limit);
  const hasMore = filtered.length > limit;
  const last = page[page.length - 1];
  res.json({ posts: page, hasMore, nextCursor: hasMore && last ? `${new Date(last.createdAt).toISOString()}_${last._id}` : null });
});

postsRoute.post('/', requireAuth, image, (req, res) => {
  const text = String(req.body.text || '').trim();
  if (!text && !req.file) return res.status(400).json({ message: 'Add some text or an image' });
  const post = {
    _id: id(),
    author: { userId: req.user.id, username: req.user.username },
    text,
    imageUrl: req.file ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}` : '',
    likes: [], comments: [], likeCount: 0, commentCount: 0,
    createdAt: new Date(), updatedAt: new Date(),
  };
  posts.unshift(post);
  res.status(201).json(post);
});

postsRoute.post('/:id/like', requireAuth, (req, res) => {
  const post = posts.find((item) => item._id === req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const existing = post.likes.findIndex((like) => like.userId === req.user.id);
  const liked = existing === -1;
  if (liked) post.likes.push({ userId: req.user.id, username: req.user.username });
  else post.likes.splice(existing, 1);
  post.likeCount = post.likes.length;
  res.json({ liked, likeCount: post.likeCount, likes: post.likes.map((like) => like.username) });
});

postsRoute.post('/:id/comments', requireAuth, (req, res) => {
  const post = posts.find((item) => item._id === req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const text = String(req.body.text || '').trim();
  if (!text || text.length > 300) return res.status(400).json({ message: 'Comment must be 1 to 300 characters' });
  const comment = { _id: id(), userId: req.user.id, username: req.user.username, text, createdAt: new Date() };
  post.comments.push(comment);
  post.commentCount = post.comments.length;
  res.status(201).json({ commentCount: post.commentCount, comment });
});

postsRoute.delete('/:id', requireAuth, (req, res) => {
  const index = posts.findIndex((item) => item._id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Post not found' });
  if (posts[index].author.userId !== req.user.id) return res.status(403).json({ message: 'You can only delete your own posts' });
  posts.splice(index, 1);
  res.json({ message: 'Post deleted' });
});

postsRoute.delete('/:id/comments/:commentId', requireAuth, (req, res) => {
  const post = posts.find((item) => item._id === req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const index = post.comments.findIndex((comment) => comment._id === req.params.commentId && comment.userId === req.user.id);
  if (index === -1) return res.status(404).json({ message: 'Your comment not found' });
  post.comments.splice(index, 1);
  post.commentCount = post.comments.length;
  res.json({ commentCount: post.commentCount });
});

module.exports = { auth, posts: postsRoute };