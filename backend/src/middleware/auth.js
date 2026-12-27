const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return res.status(401).json({ message: 'Please log in' });
  try {
    const { id, username } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id, username };
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Log in again' });
  }
};
