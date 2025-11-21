const mongoose = require('mongoose');


const TaskSchema = new mongoose.Schema({
title: { type: String, required: true },
description: { type: String },
creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
dueDate: { type: Date },
priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
status: { type: String, enum: ['pending', 'in_progress', 'completed', 'cancelled'], default: 'pending' },
createdAt: { type: Date, default: Date.now },
updatedAt: { type: Date }
});


TaskSchema.pre('save', function (next) {
this.updatedAt = new Date();
next();
});


module.exports = mongoose.model('Task', TaskSchema);