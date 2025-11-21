const jwt = require('jsonwebtoken');
const User = require('../models/User');


// Simple token blacklist in memory (for demo). Use Redis in production.
const tokenBlacklist = new Set();


exports.authenticate = async (req, res, next) => {
const authHeader = req.headers.authorization;
if (!authHeader || !authHeader.startsWith('Bearer ')) {
return res.status(401).json({ message: 'Authorization header required' });
}
const token = authHeader.split(' ')[1];
if (tokenBlacklist.has(token)) return res.status(401).json({ message: 'Token invalidated' });


try {
const payload = jwt.verify(token, process.env.JWT_SECRET);
const user = await User.findById(payload.id).select('-password');
if (!user) return res.status(401).json({ message: 'User not found' });
req.user = user;
req.token = token;
next();
} catch (err) {
return res.status(401).json({ message: 'Invalid token' });
}
};


exports.logout = (token) => {
tokenBlacklist.add(token);
};


// Expose blacklist for testing (not for production)
exports._tokenBlacklist = tokenBlacklist;