const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const createRateLimiter = require('../middleware/rateLimiter');
const { authenticate } = require('../middleware/auth');


// Registration
router.post('/register', [
body('username').isLength({ min: 3 }),
body('email').isEmail(),
body('password').isStrongPassword(),
], authController.register);


// Login (rate limited)
router.post('/login', createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10 }), [
body('identifier').notEmpty(),
body('password').notEmpty(),
], authController.login);


// logout
router.post('/logout', authenticate, authController.logoutUser);


module.exports = router;