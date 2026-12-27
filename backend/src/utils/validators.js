const { body, param, query, validationResult } = require('express-validator');

// Output is escaped by React, so text is trimmed and type-checked, not HTML-encoded.
const str = (field) => body(field).isString().withMessage(`${field} is required`).bail();

const check = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  res.status(400).json({ message: errors[0].message, errors });
};

exports.signup = [
  str('username').trim().matches(/^[A-Za-z0-9_]{3,20}$/).withMessage('Use 3-20 letters, numbers or _'),
  str('email').trim().isEmail().withMessage('Enter a valid email').toLowerCase(),
  str('password').isLength({ min: 6, max: 72 }).withMessage('Password needs 6-72 characters'),
  check,
];
exports.login = [
  str('email').trim().isEmail().withMessage('Enter a valid email').toLowerCase(),
  str('password').notEmpty().withMessage('Enter your password'),
  check,
];
exports.createPost = [
  body('text').optional().isString().bail().trim().isLength({ max: 500 }).withMessage('Posts are limited to 500 characters'),
  check,
];
exports.listPosts = [
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be 1-50'),
  query('author').optional().isMongoId().withMessage('Invalid author'),
  query('cursor').optional().matches(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z_[a-f\d]{24}$/).withMessage('Invalid cursor'),
  check,
];
exports.postId = [param('id').isMongoId().withMessage('Invalid post id'), check];
exports.comment = [
  param('id').isMongoId().withMessage('Invalid post id'),
  str('text').trim().isLength({ min: 1, max: 300 }).withMessage('Comment needs 1-300 characters'),
  check,
];
exports.commentId = [param('id').isMongoId(), param('commentId').isMongoId().withMessage('Invalid comment id'), check];
