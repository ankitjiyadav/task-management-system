exports.authorizeRoles = (...allowedRoles) => {
return (req, res, next) => {
const userRoles = req.user.roles || [];
const has = userRoles.some(r => allowedRoles.includes(r));
if (!has) return res.status(403).json({ message: 'Forbidden: insufficient role' });
next();
};
};