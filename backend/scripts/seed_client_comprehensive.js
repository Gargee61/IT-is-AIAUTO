import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Project from '../models/Project.js';
import User from '../models/User.js';
import Milestone from '../models/Milestone.js';
import Payment from '../models/Payment.js';
import Task from '../models/Task.js';
import SiteLog from '../models/SiteLog.js';

dotenv.config();

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_ATLAS_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Find Client users (both Gargee and meenakshi)
        const clients = await User.find({ role: 'Client' });
        if (clients.length === 0) {
            console.log('❌ No Client users found.');
            process.exit(1);
        }

        for (const client of clients) {
            console.log(`\n🚀 Seeding data for Client: ${client.name} (${client.email})`);

            // 2. Clear existing data related to this client's projects
            const oldProjects = await Project.find({ assignedTo: client._id });
            const oldProjectIds = oldProjects.map(p => p._id);

            await Milestone.deleteMany({ projectId: { $in: oldProjectIds } });
            await Payment.deleteMany({ projectId: { $in: oldProjectIds } });
            await Task.deleteMany({ projectId: { $in: oldProjectIds } });
            await SiteLog.deleteMany({ project: { $in: oldProjectIds } });
            await Project.deleteMany({ assignedTo: client._id });

            console.log('🧹 Cleared old data for this client.');

            // 3. Create a Main Project
            const project = new Project({
                name: 'Skyline Premium Residency',
                location: 'Sector 5, Silicon Valley',
                description: 'A state-of-the-art residential complex with smart-home features.',
                status: 'In Progress',
                assignedTo: client._id,
                totalUnits: 150,
                soldUnits: 30,
                availableUnits: 120,
                budget: '$5,000,000',
                spent: '$1,200,000',
                progress: 25,
                startDate: new Date('2025-02-01'),
                endDate: new Date('2027-06-30')
            });
            const savedProject = await project.save();
            console.log(`✅ Project Created: ${savedProject.name}`);

            // 4. Create Milestones
            const milestones = [
                { title: 'Foundation Completed', date: new Date('2025-05-15'), status: 'Completed', description: 'Excavation and foundation work finished.' },
                { title: 'Superstructure Start', date: new Date('2025-06-01'), status: 'In Progress', description: 'Beginning the structural framework.' },
                { title: 'Plumbing & Electrical', date: new Date('2025-12-10'), status: 'Upcoming', description: 'Internal MEP work.' },
                { title: 'Finishing Works', date: new Date('2026-08-20'), status: 'Upcoming', description: 'Plastering, painting, and tiling.' }
            ].map(m => ({ ...m, projectId: savedProject._id }));
            await Milestone.insertMany(milestones);
            console.log(`✅ ${milestones.length} Milestones added.`);

            // 5. Create Payments
            const payments = [
                { amount: '$50,000', status: 'Paid', method: 'Bank Transfer', date: new Date('2025-02-15') },
                { amount: '$75,000', status: 'Paid', method: 'Online Payment', date: new Date('2025-04-10') },
                { amount: '$100,000', status: 'Pending', method: 'Check', date: new Date('2025-07-01') }
            ].map(p => ({ ...p, projectId: savedProject._id, clientId: client._id }));
            await Payment.insertMany(payments);
            console.log(`✅ ${payments.length} Payments added.`);

            // 6. Create Tasks (for Modal)
            const tasks = [
                { task: 'Excavation', category: 'Structural', status: 'Completed', progress: 100, startDate: new Date('2025-02-05'), endDate: new Date('2025-03-01') },
                { task: 'Piling Work', category: 'Structural', status: 'Completed', progress: 100, startDate: new Date('2025-03-05'), endDate: new Date('2025-04-15') },
                { task: 'Ground Floor Slab', category: 'Structural', status: 'In Progress', progress: 40, startDate: new Date('2025-05-01'), endDate: new Date('2025-06-15') },
                { task: 'Procurement of Cement', category: 'Other', status: 'In Progress', progress: 60, startDate: new Date('2025-05-10'), endDate: new Date('2025-05-30') }
            ].map(t => ({ ...t, projectId: savedProject._id }));
            await Task.insertMany(tasks);
            console.log(`✅ ${tasks.length} Tasks added.`);

            // 7. Create Site Logs (Documents)
            const siteLogs = [
                { type: 'inspection', description: 'Foundation structural integrity check passed.', documents: ['/uploads/structural_audit_v1.pdf'], timestamp: new Date('2025-04-20') },
                { type: 'general', description: 'Site layout plan updated with landscaping details.', documents: ['/uploads/landscape_design_v2.pdf'], timestamp: new Date('2025-05-02') }
            ].map(l => ({ ...l, project: savedProject._id }));
            await SiteLog.insertMany(siteLogs);
            console.log(`✅ ${siteLogs.length} Site Logs (Documents) added.`);
        }

        console.log('\n🌟 Client Dashboards Restored and Enhanced!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seed();
