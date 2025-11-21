const rateLimit = require('express-rate-limit');


const createRateLimiter = (options = {}) => {
const windowMs = options.windowMs || 15 * 60 * 1000; // 15 min
const max = options.max || 100;
return rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false });
};


module.exports = createRateLimiter;