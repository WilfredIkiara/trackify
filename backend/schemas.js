const mongoose = require('mongoose');
// 1. User Schema (for team members, managers, trainers, etc.)
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // In real app, store hashed passwords!
    role: { type: String, enum: ['admin', 'manager', 'member'], default: 'member' },
    project: { type: String },
}, { timestamps: true });
const User = mongoose.model('User', userSchema);

// 2. Project Schema
const projectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: String,
    budget: Number,
    startDate: { type: Date, default: Date.now },
    endDate: Date,
    status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'On Hold', 'Completed', 'Cancelled'],
    default: 'Not Started'
    },
    priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
    },
    goalId: {type : [String]},
    manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Reference to a User
    teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Array of User references
}, { timestamps: true });
const Project = mongoose.model('Project', projectSchema);

// 3. Goal Schema (related to a Project)
const goalSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed'],
    default: 'Not Started'
    },
    dueDate: Date,
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
const Goal = mongoose.model('Goal', goalSchema);

// 4. Task Schema (related to a Project, optionally to a Goal)
const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    goalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Goal' }, // Optional: if task belongs to a specific goal
    UserId: {type : [String]},
    status: {
    type: String,
    enum: ['To Do', 'In Progress', 'Blocked', 'Done'],
    default: 'To Do'
    },
    priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
    },
    dueDate: Date,
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    comments: [{ // Embedded comments
    text: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
    }],
    attachments: [{ // Embedded attachments (in real app, store file paths/URLs)
    filename: String,
    url: String
    }],
}, { timestamps: true });
const Task = mongoose.model('Task', taskSchema);

module.exports = {
    Task,
    Goal,
    Project,
    User
};
