import express from 'express';
import Task from '../models/Task.js';

const router = express.Router();

// @route   GET /api/tasks/project/:projectId
router.get('/project/:projectId', async (req, res) => {
    try {
        const tasks = await Task.find({ projectId: req.params.projectId }).populate('dependency').sort({ startDate: 1 });
        res.json(tasks);
    } catch (err) {
        console.error('❌ Error fetching project tasks:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/tasks
router.get('/', async (req, res) => {
    try {
        const tasks = await Task.find().populate('dependency').sort({ createdAt: -1 });
        res.json(tasks);
    } catch (err) {
        console.error('❌ Error fetching tasks:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/tasks
router.post('/', async (req, res) => {
    try {
        const body = { ...req.body };
        // Remove empty strings for ObjectIds to prevent Mongoose cast errors
        if (body.dependency === '') delete body.dependency;
        if (body.projectId === '') delete body.projectId;

        const newTask = new Task(body);
        const saved = await newTask.save();

        const io = req.app.get('io');
        if (io) io.emit('taskUpdated', saved);

        res.status(201).json(saved);
    } catch (err) {
        console.error('❌ Error saving task:', err.message);
        res.status(500).send('Server Error: ' + err.message);
    }
});

// @route   PATCH /api/tasks/:id
router.patch('/:id', async (req, res) => {
    try {
        const body = { ...req.body };

        // Remove empty strings for ObjectIds to prevent Mongoose cast errors
        if (body.dependency === '') body.dependency = null;
        if (body.projectId === '') body.projectId = null;

        // Find the task first to handle remarks properly
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        // If progress is changed to 100, set status to Completed
        if (body.progress === 100) {
            body.status = 'Completed';
        } else if (body.progress > 0 && body.progress < 100) {
            body.status = 'In Progress';
        }

        // Handle remark: push to array if exists
        if (body.remark) {
            task.remarks.push({ text: body.remark });
            delete body.remark;
        }

        // Update other fields
        Object.assign(task, body);

        const updated = await task.save();
        await updated.populate('dependency');

        const io = req.app.get('io');
        if (io) io.emit('taskUpdated', updated);

        res.json(updated);
    } catch (err) {
        console.error('❌ Error updating task:', err.message);
        res.status(500).send('Server Error: ' + err.message);
    }
});

export default router;
