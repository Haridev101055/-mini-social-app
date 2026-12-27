const mongoose = require('mongoose');
const Post = require('../models/Post');
const cloudinary = require('../config/cloudinary');
const { uploadToCloudinary } = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');

const notFound = (res, what = 'Post') => res.status(404).json({ message: `${what} not found` });

exports.create = asyncHandler(async (req, res) => {
  const text = req.body.text || '';
  if (!text && !req.file) return res.status(400).json({ message: 'Add some text or an image' });
  const upload = req.file ? await uploadToCloudinary(req.file.buffer) : null;
  const post = await Post.create({
    author: { userId: req.user.id, username: req.user.username },
    text,
    imageUrl: upload?.secure_url,
    imagePublicId: upload?.public_id,
  });
  const data = post.toObject();
  delete data.imagePublicId;
  res.status(201).json(data);
});

exports.list = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || 10;
  const filter = {};
  if (req.query.author) filter['author.userId'] = req.query.author;
  if (req.query.cursor) {
    // Cursor = "<createdAt>_<id>" of the last post sent. Fetch strictly older posts;
    // posts sharing that exact timestamp are ordered by _id.
    const [date, id] = req.query.cursor.split('_');
    const createdAt = new Date(date);
    if (Number.isNaN(createdAt.getTime())) return res.status(400).json({ message: 'Invalid cursor' });
    filter.$or = [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: new mongoose.Types.ObjectId(id) } }];
  }
  // One extra document tells us whether another page exists.
  const docs = await Post.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit + 1).lean();
  const hasMore = docs.length > limit;
  const posts = docs.slice(0, limit);
  const last = posts[posts.length - 1];
  res.json({ posts, hasMore, nextCursor: hasMore ? `${last.createdAt.toISOString()}_${last._id}` : null });
});

exports.toggleLike = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { id: userId, username } = req.user;
  const opts = { new: true, timestamps: false };
  // Each update is conditional on the current like state, so the count cannot drift.
  let post = await Post.findOneAndUpdate(
    { _id: id, 'likes.userId': { $ne: userId } },
    { $push: { likes: { userId, username } }, $inc: { likeCount: 1 } },
    opts
  );
  const liked = Boolean(post);
  if (!post) {
    post = await Post.findOneAndUpdate(
      { _id: id, 'likes.userId': userId },
      { $pull: { likes: { userId } }, $inc: { likeCount: -1 } },
      opts
    );
  }
  if (!post) return notFound(res);
  res.json({ liked, likeCount: post.likeCount, likes: post.likes.map((l) => l.username) });
});

exports.addComment = asyncHandler(async (req, res) => {
  const comment = {
    _id: new mongoose.Types.ObjectId(),
    userId: req.user.id,
    username: req.user.username,
    text: req.body.text,
    createdAt: new Date(),
  };
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: comment }, $inc: { commentCount: 1 } },
    { new: true, timestamps: false }
  );
  if (!post) return notFound(res);
  res.status(201).json({ commentCount: post.commentCount, comment });
});

exports.remove = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).select('+imagePublicId');
  if (!post) return notFound(res);
  if (String(post.author.userId) !== req.user.id) return res.status(403).json({ message: 'You can only delete your own posts' });
  await post.deleteOne();
  // Best effort: a failed image cleanup should not fail the delete.
  if (post.imagePublicId) await cloudinary.uploader.destroy(post.imagePublicId).catch(() => {});
  res.json({ message: 'Post deleted' });
});

exports.removeComment = asyncHandler(async (req, res) => {
  const { id, commentId } = req.params;
  const post = await Post.findOneAndUpdate(
    { _id: id, comments: { $elemMatch: { _id: commentId, userId: req.user.id } } },
    { $pull: { comments: { _id: commentId } }, $inc: { commentCount: -1 } },
    { new: true, timestamps: false }
  );
  if (!post) return notFound(res, 'Your comment');
  res.json({ commentCount: post.commentCount });
});
