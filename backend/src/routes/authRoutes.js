const router = require('express').Router();
const c = require('../controllers/authController');
const v = require('../utils/validators');
const auth = require('../middleware/auth');

router.post('/signup', v.signup, c.signup);
router.post('/login', v.login, c.login);
router.get('/me', auth, c.me);
module.exports = router;
