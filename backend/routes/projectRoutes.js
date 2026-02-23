import express from 'express';
import Project from '../models/Project.js';
import Task from '../models/Task.js';

const router = express.Router();

// @route   GET /api/projects
// @desc    Get all projects
router.get('/', async (req, res) => {
    try {
        const projects = await Project.find().populate('assignedTo', 'name email role');
        res.json(projects);
    } catch (err) {
        console.error('❌ Error fetching projects:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/projects/:id
// @desc    Get a single project by ID
router.get('/:id', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id).populate('assignedTo', 'name email role');
        if (!project) return res.status(404).json({ message: 'Project not found' });
        res.json(project);
    } catch (err) {
        console.error('❌ Error fetching project:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/projects
// @desc    Create a new project and emit socket event
router.post('/', async (req, res) => {
    try {
        const { name, title, description, assignedTo, status, totalUnits, soldUnits, budget, spent, progress, location, startDate, endDate } = req.body;
        const projectName = name || title;

        if (!projectName) {
            return res.status(400).json({ message: 'Please provide project name' });
        }

        const newProject = new Project({
            name: projectName,
            description,
            assignedTo,
            status: status || 'In Progress',
            totalUnits: totalUnits || 0,
            soldUnits: soldUnits || 0,
            budget: budget || '$0',
            spent: spent || '$0',
            progress: progress || 0,
            location: location || "",
            startDate,
            endDate
        });

        const savedProject = await newProject.save();

        // Emit socket event
        const io = req.app.get('io');
        if (io) {
            io.emit('project-added', savedProject);
            console.log('📢 Real-time event emitted: project-added', savedProject._id);
        }

        res.status(201).json(savedProject);
    } catch (err) {
        console.error('❌ Error saving project:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PATCH /api/projects/:id
// @desc    Update a project and emit socket event
router.patch('/:id', async (req, res) => {
    try {
        const updated = await Project.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        ).populate('assignedTo', 'name email role');

        if (!updated) return res.status(404).json({ message: 'Project not found' });

        const io = req.app.get('io');
        if (io) {
            io.emit('project-updated', updated);
            console.log('📢 Real-time event emitted: project-updated', updated._id);
        }

        res.json(updated);
    } catch (err) {
        console.error('❌ Error updating project:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/projects/generate-schedule
// @desc    AI Generate a project and its schedule (Tasks)
router.post('/generate-schedule', async (req, res) => {
    try {
        const { projectName, projectType, startDate, floors, area, method } = req.body;

        if (!projectName) return res.status(400).json({ message: 'Project name is required' });

        // 1. Create the Project
        const newProject = new Project({
            name: projectName,
            description: `AI Generated ${projectType} project using ${method} method.`,
            status: 'Active',
            budget: `$${(parseInt(area) * 250).toLocaleString()}`, // Mock budget calculation
            progress: 0,
            totalUnits: floors || 1,
            startDate: startDate || new Date()
        });

        const savedProject = await newProject.save();

        // 2. Define AI WBS (Work Breakdown Structure) Templates
        const templates = {
            'Villa': [
                { task: 'Site Clearing & Levelling', duration: 5, category: 'Other' },
                { task: 'Excavation for Foundation', duration: 10, category: 'Structural' },
                { task: 'PCC and Footing Work', duration: 15, category: 'Structural' },
                { task: 'Plinth Beam & Filling', duration: 12, category: 'Structural' },
                { task: 'Brickwork up to Lintel', duration: 20, category: 'Structural' },
                { task: 'RCC Slab Casting', duration: 7, category: 'Structural' },
                { task: 'Plumbing & Concealed Piping', duration: 15, category: 'Plumbing' },
                { task: 'Electrical Wiring', duration: 10, category: 'Electrical' },
                { task: 'Internal Plastering', duration: 15, category: 'Finishing' },
                { task: 'Flooring & Tiling', duration: 18, category: 'Finishing' }
            ],
            'Apartment': [
                { task: 'Piling Work', duration: 30, category: 'Structural' },
                { task: 'Raft Foundation', duration: 20, category: 'Structural' },
                { task: 'Basement Columns', duration: 15, category: 'Structural' },
                { task: 'Staircase & Lift Well', duration: 40, category: 'Structural' },
                { task: 'Typical Floor Slab (Cycle)', duration: 10, category: 'Structural' },
                { task: 'Fire Fighting System Installation', duration: 25, category: 'Other' },
                { task: 'External ACP Cladding', duration: 30, category: 'Finishing' }
            ],
            'Commercial': [
                { task: 'Deep Basement Excavation', duration: 45, category: 'Structural' },
                { task: 'Steel Structure Erection', duration: 60, category: 'Structural' },
                { task: 'Glass Facade Installation', duration: 40, category: 'Finishing' },
                { task: 'HVAC Ducting', duration: 35, category: 'Other' },
                { task: 'Data & Networking Setup', duration: 20, category: 'Electrical' }
            ]
        };

        const selectedTemplate = templates[projectType] || templates['Villa'];
        let currentStartDate = new Date(startDate || Date.now());

        const taskPromises = selectedTemplate.map(async (t, index) => {
            const taskEndDate = new Date(currentStartDate);
            taskEndDate.setDate(taskEndDate.getDate() + t.duration);

            const newTask = new Task({
                task: t.task,
                projectId: savedProject._id,
                category: t.category,
                startDate: new Date(currentStartDate),
                endDate: taskEndDate,
                duration: t.duration,
                status: index === 0 ? 'In Progress' : 'Pending',
                priority: index < 3 ? 'High' : 'Medium',
                progress: 0
            });

            // Move pointer for next task (sequential for now)
            currentStartDate = new Date(taskEndDate);
            return newTask.save();
        });

        const createdTasks = await Promise.all(taskPromises);

        // 3. Emit real-time events
        const io = req.app.get('io');
        if (io) {
            io.emit('project-added', savedProject);
            io.emit('taskUpdated', { projectId: savedProject._id });
        }

        res.status(201).json({
            message: 'Project and schedule generated successfully',
            project: savedProject,
            tasksCreated: createdTasks.length
        });

    } catch (err) {
        console.error('❌ Error generating schedule:', err.message);
        res.status(500).json({ message: 'Server Error: ' + err.message });
    }
});

export default router;
