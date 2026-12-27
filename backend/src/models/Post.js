const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const person = { userId: { type: ObjectId, required: true }, username: { type: String, required: true } };
const like = new mongoose.Schema(person, { _id: false });
const comment = new mongoose.Schema({
  ...person,
  text: { type: String, required: true, maxlength: 300 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema(
  {
    author: person,
    text: { type: String, maxlength: 500, default: '' },
    imageUrl: { type: String, default: '' },
    imagePublicId: { type: String, default: '', select: false },
    likes: [like],
    comments: [comment],
    likeCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);
// _id is the tie-breaker used by cursor pagination.
postSchema.index({ createdAt: -1, _id: -1 });
postSchema.index({ 'author.userId': 1 });

module.exports = mongoose.model('Post', postSchema);
