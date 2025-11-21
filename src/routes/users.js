const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/authorize');
const userController = require('../controllers/userController');


router.get('/me', authenticate, userController.getProfile);


// admin routes
router.get('/', authenticate, authorizeRoles('Admin'), userController.listUsers);
router.patch('/:id', authenticate, authorizeRoles('Admin'), userController.updateUser);


module.exports = router;