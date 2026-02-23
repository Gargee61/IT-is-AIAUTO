import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Project from '../models/Project.js';
import User from '../models/User.js';

dotenv.config();

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_ATLAS_URI);
        console.log('✅ Connected to MongoDB');

        const projects = await Project.find().populate('assignedTo');
        console.log(`Found ${projects.length} projects:`);
        projects.forEach(p => {
            console.log(`- Project: ${p.name || p.title}`);
            console.log(`  ID: ${p._id}`);
            console.log(`  Assigned To: ${p.assignedTo ? p.assignedTo.email : 'None'}`);
        });

        const users = await User.find({ role: 'Client' });
        console.log(`\nFound ${users.length} Clients:`);
        users.forEach(u => {
            console.log(`- Client: ${u.name} (${u.email}) ID: ${u._id}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

check();
