const { validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { logout } = require('../middleware/auth');
const sendConfirmationEmail = require('../utils/notify');


const createToken = (user) => {
 console.log("JWT_SECRET:", process.env.JWT_SECRET);
return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};


exports.register = async (req, res, next) => {
try {
const errors = validationResult(req);
if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });


const { username, email, password } = req.body;
const exists = await User.findOne({ $or: [{ email }, { username }] });
if (exists) return res.status(400).json({ message: 'User already exists' });


const user = new User({ username, email, password });
await user.save();


// optional: send confirmation email (async)
try { sendConfirmationEmail(user.email, 'Welcome!', `Hello ${user.username}, welcome`); } catch (e) { console.warn('Email failed', e.message); }


const token = createToken(user);
res.status(201).json({ token });
} catch (err) { next(err); }
};


exports.login = async (req, res, next) => {
try {
const errors = validationResult(req);
if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });


const { identifier, password } = req.body; // identifier = email or username
const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] });
if (!user) return res.status(400).json({ message: 'Invalid credentials' });


const ok = await user.comparePassword(password);
if (!ok) return res.status(400).json({ message: 'Invalid credentials' });


const token = createToken(user);
res.json({ token });
} catch (err) { next(err); }
};


exports.logoutUser = async (req, res, next) => {
try {
const token = req.token;
if (!token) return res.status(400).json({ message: 'No token found' });
logout(token);
res.json({ message: 'Logged out' });
} catch (err) { next(err); }
};