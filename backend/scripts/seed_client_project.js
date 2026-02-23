import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Project from '../models/Project.js';
import User from '../models/User.js';

dotenv.config();

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_ATLAS_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Find a Client user
        const client = await User.findOne({ role: 'Client' });
        if (!client) {
            console.log('❌ No Client user found. Please create one first or run login/signup.');
            process.exit(1);
        }
        console.log(`👤 Using Client: ${client.name} (${client.email})`);

        // 2. Clear existing projects for this client (optional, but keep it clean)
        await Project.deleteMany({ assignedTo: client._id });
        console.log('🧹 Cleared old projects for this client.');

        // 3. Create a New Project
        const project = new Project({
            name: 'Imperial Heights',
            title: 'Imperial Heights', // Model has title/name ambiguity in some implementations, Project.js has 'name' required
            location: 'Skyline District, Block 4',
            description: 'Luxury 3BHK Apartment Complex with AI-integrated amenities.',
            status: 'In Progress',
            assignedTo: client._id,
            totalUnits: 120,
            soldUnits: 45,
            availableUnits: 75,
            budget: '$2,500,000',
            spent: '$850,000',
            progress: 35,
            startDate: new Date('2025-01-10'),
            endDate: new Date('2026-12-25')
        });

        const savedProject = await project.save();
        console.log(`✅ Project Created: ${savedProject.name} (ID: ${savedProject._id})`);

        // Note: Other models like Milestones, Payments, Tasks might be needed for a FULL dashboard.
        // We can add them here if the models exist.

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seed();
