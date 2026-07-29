import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import ServiceCategory from '../models/ServiceCategory.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Application from '../models/Application.js';

const categories = [
  { name: 'Plumbing', description: 'Pipe repairs, installations, and maintenance', icon: 'Wrench' },
  { name: 'Electrical', description: 'Wiring, fixtures, and electrical repairs', icon: 'Zap' },
  { name: 'Cleaning', description: 'Home and office cleaning services', icon: 'Sparkles' },
  { name: 'Painting', description: 'Interior and exterior painting', icon: 'Paintbrush' },
  { name: 'Carpentry', description: 'Furniture and woodwork services', icon: 'Hammer' },
  { name: 'AC Repair', description: 'Air conditioning installation and repair', icon: 'Wind' },
  { name: 'Appliance Repair', description: 'Home appliance maintenance and repair', icon: 'Settings' },
  { name: 'Beauty & Wellness', description: 'Salon and wellness services at home', icon: 'Heart' },
  { name: 'Other', description: 'Other professional services', icon: 'MoreHorizontal' },
];

const seed = async () => {
  await connectDB();

  for (const cat of categories) {
    await ServiceCategory.findOneAndUpdate({ name: cat.name }, cat, { upsert: true, new: true });
  }
  console.log('Categories seeded');

  const adminEmail = 'admin@providerportal.com';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const hashed = await bcrypt.hash('Admin@123456', 12);
    admin = await User.create({
      name: 'Portal Admin',
      email: adminEmail,
      phone: '9999999999',
      password: hashed,
      role: 'ADMIN',
    });
    console.log('Admin created: admin@providerportal.com / Admin@123456');
  }

  const providerEmail = 'provider@demo.com';
  let provider = await User.findOne({ email: providerEmail });
  if (!provider) {
    const hashed = await bcrypt.hash('Provider@123', 12);
    provider = await User.create({
      name: 'Demo Provider',
      email: providerEmail,
      phone: '9876543210',
      password: hashed,
      role: 'PROVIDER',
    });

    const allCats = await ServiceCategory.find({ isActive: true }).limit(3);
    const profile = await ProviderProfile.create({
      userId: provider._id,
      gender: 'MALE',
      dateOfBirth: new Date('1990-05-15'),
      skills: ['Pipe fitting', 'Leak repair', 'Installation'],
      yearsOfExperience: 5,
      professionalDescription: 'Experienced plumber with 5+ years serving residential clients.',
      serviceCategories: allCats.map((c) => c._id),
      serviceLocation: {
        address: '123 Main Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        pincode: '400001',
        serviceRadius: 15,
      },
      profileCompletion: 60,
    });

    await Application.create({
      providerId: profile._id,
      status: 'DRAFT',
      statusHistory: [
        { status: 'DRAFT', remarks: 'Registration completed', changedAt: new Date() },
      ],
    });
    console.log('Demo provider created: provider@demo.com / Provider@123');
  }

  console.log('Seed completed');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
