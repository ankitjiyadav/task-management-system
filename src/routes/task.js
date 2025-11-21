const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/authorize');
const taskController = require('../controllers/taskController');


router.post('/', authenticate, [
body('title').notEmpty().withMessage('Title required'),
body('priority').optional().isIn(['low','medium','high'])
], taskController.createTask);


router.get('/', authenticate, taskController.getTasks);
router.get('/analytics', authenticate, authorizeRoles('Admin','Manager'), taskController.analytics);
router.get('/:id', authenticate, taskController.getTask);
router.patch('/:id', authenticate, taskController.updateTask);
router.delete('/:id', authenticate, taskController.deleteTask);


router.post('/:id/assign', authenticate, authorizeRoles('Admin','Manager'), [ body('assignee').notEmpty() ], taskController.assignTask);


module.exports = router;