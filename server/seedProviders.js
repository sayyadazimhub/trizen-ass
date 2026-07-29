import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './src/models/User.js';
import ProviderProfile from './src/models/ProviderProfile.js';
import Application from './src/models/Application.js';
import ServiceCategory from './src/models/ServiceCategory.js';

dotenv.config();

const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/proserve';

const providerData = [
  { name: 'John Doe', email: 'john@example.com', phone: '1234567890', city: 'New York', cat: 'Plumbing', exp: 5 },
  { name: 'Jane Smith', email: 'jane@example.com', phone: '2345678901', city: 'Los Angeles', cat: 'Cleaning', exp: 3 },
  { name: 'Mike Johnson', email: 'mike@example.com', phone: '3456789012', city: 'Chicago', cat: 'Electrical', exp: 8 },
  { name: 'Sarah Williams', email: 'sarah@example.com', phone: '4567890123', city: 'Houston', cat: 'Painting', exp: 4 },
  { name: 'David Brown', email: 'david@example.com', phone: '5678901234', city: 'Phoenix', cat: 'Carpentry', exp: 6 },
  { name: 'Emily Davis', email: 'emily@example.com', phone: '6789012345', city: 'Philadelphia', cat: 'Salon', exp: 2 },
  { name: 'James Miller', email: 'james@example.com', phone: '7890123456', city: 'San Antonio', cat: 'Auto Repair', exp: 10 },
  { name: 'Jessica Wilson', email: 'jessica@example.com', phone: '8901234567', city: 'San Diego', cat: 'Landscaping', exp: 7 },
  { name: 'Robert Moore', email: 'robert@example.com', phone: '9012345678', city: 'Dallas', cat: 'Moving', exp: 5 },
  { name: 'Linda Taylor', email: 'linda@example.com', phone: '0123456789', city: 'San Jose', cat: 'Pest Control', exp: 9 },
  { name: 'William Anderson', email: 'william@example.com', phone: '1122334455', city: 'Austin', cat: 'Plumbing', exp: 4 },
  { name: 'Elizabeth Thomas', email: 'elizabeth@example.com', phone: '2233445566', city: 'Jacksonville', cat: 'Cleaning', exp: 1 },
];

async function seedProviders() {
  try {
    await mongoose.connect(DB_URI);
    console.log('Connected to MongoDB.');

    // Ensure some categories exist
    const categories = ['Plumbing', 'Cleaning', 'Electrical', 'Painting', 'Carpentry', 'Salon', 'Auto Repair', 'Landscaping', 'Moving', 'Pest Control'];
    
    for (const catName of categories) {
      await ServiceCategory.findOneAndUpdate(
        { name: catName },
        { name: catName, isActive: true },
        { upsert: true, new: true }
      );
    }

    const allCategories = await ServiceCategory.find();
    const catMap = {};
    allCategories.forEach(c => { catMap[c.name] = c._id; });

    const passwordHash = await bcrypt.hash('password123', 12);

    for (let data of providerData) {
      let user = await User.findOne({ email: data.email });
      if (!user) {
        user = await User.create({
          name: data.name,
          email: data.email,
          phone: data.phone,
          password: passwordHash,
          role: 'PROVIDER',
        });

        const profile = await ProviderProfile.create({
          userId: user._id,
          gender: 'MALE',
          yearsOfExperience: data.exp,
          professionalDescription: `I am an experienced ${data.cat} professional with over ${data.exp} years of experience.`,
          serviceLocation: { city: data.city, state: 'State', serviceRadius: 20 },
          serviceCategories: [catMap[data.cat]],
          profileCompletion: 100
        });

        await Application.create({
          providerId: profile._id,
          status: 'APPROVED',
          statusHistory: [{ status: 'APPROVED', remarks: 'Seeded via script' }]
        });
        
        console.log(`Created provider: ${data.name}`);
      } else {
        console.log(`Provider already exists: ${data.name}`);
      }
    }
    
    console.log('Seeding completed.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding providers:', error);
    process.exit(1);
  }
}

seedProviders();
