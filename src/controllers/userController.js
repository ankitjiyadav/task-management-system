const User = require('../models/User');


exports.getProfile = async (req, res, next) => {
try {
const user = req.user;
res.json({ username: user.username, email: user.email, roles: user.roles, team: user.team, createdAt: user.createdAt });
} catch (err) { next(err); }
};


// Admin-only: list users
exports.listUsers = async (req, res, next) => {
try {
const users = await User.find().select('-password');
res.json(users);
} catch (err) { next(err); }
};


// Admin: update user roles or team
exports.updateUser = async (req, res, next) => {
try {
const { id } = req.params;
const update = req.body;
delete update.password; // don't update password here
const user = await User.findByIdAndUpdate(id, update, { new: true }).select('-password');
res.json(user);
} catch (err) { next(err); }
};