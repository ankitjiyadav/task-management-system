const { validationResult } = require("express-validator");
const Task = require('../models/Task');
const User = require('../models/User');
const { io } = require('../socket');
const sendTaskNotification = require('../utils/notify');

exports.createTask = async (req, res, next) => {
try {
const errors = validationResult(req);
if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
const { title, description, dueDate, priority, assignee } = req.body;
const task = new Task({ title, description, dueDate, priority, creator: req.user._id, assignee: assignee || null });
await task.save();
// notify assignee
if (assignee) {
const user = await User.findById(assignee);
if (user) sendTaskNotification(user.email, 'New Task Assigned', `Task ${title} assigned to you`);
io.to(assignee.toString()).emit('task:assigned', task);
}
res.status(201).json(task);
} catch (err) { next(err); }
};

exports.getTasks = async (req, res, next) => {
try {
const { status, priority, assignee, q, sortBy = 'dueDate', order = 'asc', page = 1, limit = 20 } = req.query;
const filter = {};
// RBAC: regular Users see only their tasks; managers and admins can filter more
if (req.user.roles.includes('User') && !req.user.roles.includes('Manager') && !req.user.roles.includes('Admin')) {
filter.$or = [{ creator: req.user._id }, { assignee: req.user._id }];
}
if (status) filter.status = status;
if (priority) filter.priority = priority;
if (assignee) filter.assignee = assignee;
if (q) filter.title = { $regex: q, $options: 'i' };
const sort = { [sortBy]: order === 'asc' ? 1 : -1 };
const skip = (parseInt(page) - 1) * parseInt(limit);
const tasks = await Task.find(filter).populate('creator', 'username email').populate('assignee', 'username email').sort(sort).skip(skip).limit(parseInt(limit));
res.json(tasks);
} catch (err) { next(err); }
};

exports.getTask = async (req, res, next) => {
try {
const task = await Task.findById(req.params.id).populate('creator', 'username email').populate('assignee', 'username email');
if (!task) return res.status(404).json({ message: 'Task not found' });


// enforce access
const isOwnerOrAssignee = task.creator._id.equals(req.user._id) || (task.assignee && task.assignee._id.equals(req.user._id));
if (!isOwnerOrAssignee && !req.user.roles.includes('Manager') && !req.user.roles.includes('Admin')) return res.status(403).json({ message: 'Forbidden' });


res.json(task);
} catch (err) { next(err); }
};

exports.updateTask = async (req, res, next) => {
try {
const update = req.body;
const task = await Task.findById(req.params.id);
if (!task) return res.status(404).json({ message: 'Task not found' });


// auth: allow creator, assignee, manager, admin
const allowed = task.creator.equals(req.user._id) || (task.assignee && task.assignee.equals(req.user._id)) || req.user.roles.includes('Manager') || req.user.roles.includes('Admin');
if (!allowed) return res.status(403).json({ message: 'Forbidden' });


Object.assign(task, update);
await task.save();


// emit socket event
io.emit('task:updated', task);


// if assignee changed, notify
if (update.assignee) {
const user = await User.findById(update.assignee);
if (user) sendTaskNotification(user.email, 'Task Assigned/Updated', `You have a task: ${task.title}`);
io.to(update.assignee.toString()).emit('task:assigned', task);
}


res.json(task);
} catch (err) { next(err); }
};


exports.deleteTask = async (req, res, next) => {
try {
const task = await Task.findById(req.params.id);
if (!task) return res.status(404).json({ message: 'Task not found' });


const allowed = task.creator.equals(req.user._id) || req.user.roles.includes('Manager') || req.user.roles.includes('Admin');
if (!allowed) return res.status(403).json({ message: 'Forbidden' });


await task.remove();
io.emit('task:deleted', { id: req.params.id });
res.json({ message: 'Task deleted' });
} catch (err) { next(err); }
};
// assignment endpoint
exports.assignTask = async (req, res, next) => {
  try {
    const { id } = req.params; // task id
    const { assignee } = req.body; // user id

    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Manager can assign only within their team (simple check using team field)
    if (req.user.roles.includes("Manager")) {
      const assigneeUser = await User.findById(assignee);
      if (!assigneeUser)
        return res.status(404).json({ message: "Assignee not found" });
      if (assigneeUser.team !== req.user.team)
        return res
          .status(403)
          .json({ message: "Cannot assign outside your team" });
    }

    task.assignee = assignee;
    await task.save();

    const user = await User.findById(assignee);
    if (user)
      sendTaskNotification(
        user.email,
        "New Task Assigned",
        `Task ${task.title} assigned to you`
      );
    io.to(assignee.toString()).emit("task:assigned", task);

    res.json(task);
  } catch (err) {
    next(err);
  }
};

// analytics: basic stats
exports.analytics = async (req, res, next) => {
  try {
    // Admin/Manager only
    const match = {};
    if (req.user.roles.includes("Manager")) {
      // manager: limit to team
      match["$or"] = [
        { creator: { $in: await getTeamUserIds(req.user.team) } },
        { assignee: { $in: await getTeamUserIds(req.user.team) } },
      ];
    }

    const total = await Task.countDocuments(match);
    const completed = await Task.countDocuments({
      ...match,
      status: "completed",
    });
    const pending = await Task.countDocuments({ ...match, status: "pending" });
    const overdue = await Task.countDocuments({
      ...match,
      dueDate: { $lt: new Date() },
      status: { $ne: "completed" },
    });

    res.json({ total, completed, pending, overdue });
  } catch (err) {
    next(err);
  }
};

async function getTeamUserIds(team) {
  if (!team) return [];
  const users = await User.find({ team }).select("_id");
  return users.map((u) => u._id);
}
