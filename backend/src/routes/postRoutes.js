const router = require('express').Router();
const c = require('../controllers/postController');
const v = require('../utils/validators');
const auth = require('../middleware/auth');
const { image } = require('../middleware/upload');

router.get('/', v.listPosts, c.list);
router.post('/', auth, image, v.createPost, c.create);
router.post('/:id/like', auth, v.postId, c.toggleLike);
router.post('/:id/comments', auth, v.comment, c.addComment);
router.delete('/:id', auth, v.postId, c.remove);
router.delete('/:id/comments/:commentId', auth, v.commentId, c.removeComment);
module.exports = router;
