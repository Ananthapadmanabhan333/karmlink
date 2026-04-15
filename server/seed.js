require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./src/models/User');
const WorkerProfile = require('./src/models/WorkerProfile');
const Job = require('./src/models/Job');

const sampleWorkers = [
  {
    name: 'Ramesh Kumar',
    phone: '9876543210',
    city: 'Mumbai',
    locality: 'Andheri West',
    serviceType: 'ironing',
    pricing: { perShirt: 8, perPant: 10, minimum: 50 },
    workScore: 145,
    jobsCompleted: 45,
    totalEarnings: 18500,
    rating: { average: 4.8, count: 38 },
    isVerified: true,
  },
  {
    name: 'Suresh Patel',
    phone: '9876543211',
    city: 'Mumbai',
    locality: 'Bandra East',
    serviceType: 'ironing',
    pricing: { perShirt: 10, perPant: 12, minimum: 60 },
    workScore: 120,
    jobsCompleted: 35,
    totalEarnings: 14200,
    rating: { average: 4.5, count: 30 },
    isVerified: true,
  },
  {
    name: 'Vikram Singh',
    phone: '9876543212',
    city: 'Delhi',
    locality: 'Dwarka',
    serviceType: 'ironing',
    pricing: { perShirt: 7, perPant: 8, minimum: 40 },
    workScore: 98,
    jobsCompleted: 28,
    totalEarnings: 9800,
    rating: { average: 4.2, count: 25 },
    isVerified: false,
  },
  {
    name: 'Anil Sharma',
    phone: '9876543213',
    city: 'Bangalore',
    locality: 'Koramangala',
    serviceType: 'laundry',
    pricing: { perShirt: 15, perPant: 20, minimum: 100 },
    workScore: 180,
    jobsCompleted: 60,
    totalEarnings: 32000,
    rating: { average: 4.9, count: 55 },
    isVerified: true,
  },
  {
    name: 'Mohan Reddy',
    phone: '9876543214',
    city: 'Hyderabad',
    locality: 'Gachibowli',
    serviceType: 'ironing',
    pricing: { perShirt: 6, perPant: 8, minimum: 35 },
    workScore: 75,
    jobsCompleted: 20,
    totalEarnings: 5500,
    rating: { average: 4.0, count: 18 },
    isVerified: true,
  },
];

const sampleCustomers = [
  { name: 'Priya Mehta', phone: '9876543220' },
  { name: 'Amit Gupta', phone: '9876543221' },
  { name: 'Neha Kapoor', phone: '9876543222' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await WorkerProfile.deleteMany({});
    await Job.deleteMany({});
    console.log('Cleared existing data');

    for (const workerData of sampleWorkers) {
      const user = new User({
        phone: workerData.phone,
        role: 'worker',
        name: workerData.name,
      });
      await user.save();

      const workerProfile = new WorkerProfile({
        user: user._id,
        serviceType: workerData.serviceType,
        location: {
          type: 'Point',
          coordinates: [72.8 + Math.random() * 0.5, 19 + Math.random() * 0.3],
          city: workerData.city,
          locality: workerData.locality,
        },
        pricing: workerData.pricing,
        workScore: workerData.workScore,
        jobsCompleted: workerData.jobsCompleted,
        totalEarnings: workerData.totalEarnings,
        rating: workerData.rating,
        isVerified: workerData.isVerified,
        isActive: true,
      });
      await workerProfile.save();
      console.log(`Created worker: ${workerData.name}`);
    }

    const adminUser = new User({
      phone: '9876543000',
      role: 'admin',
      name: 'Admin User',
    });
    await adminUser.save();
    console.log('Created admin user (phone: 9876543000)');

    for (const customerData of sampleCustomers) {
      const user = new User({
        phone: customerData.phone,
        role: 'customer',
        name: customerData.name,
      });
      await user.save();
      console.log(`Created customer: ${customerData.name}`);
    }

    console.log('\nSeed completed successfully!');
    console.log('Admin login: 9876543000 (use any OTP in dev mode)');
    console.log('Worker login examples: 9876543210, 9876543211, etc.');
    
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
