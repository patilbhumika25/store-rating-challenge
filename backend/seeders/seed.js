const bcrypt = require('bcryptjs');
const sequelize = require('../config/db');
const { User, Store, Rating } = require('../models');

const seedDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected. Starting seeding...');

    // Clear existing tables
    await sequelize.sync({ force: true });
    console.log('Database tables cleared and recreated.');

    // Common password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Password123!', salt);

    // 1. Create Users
    console.log('Creating users...');
    const admin = await User.create({
      name: 'System Administrator User', // 27 chars (>= 20)
      email: 'admin@challenge.com',
      password: passwordHash,
      address: '123 Admin Headquarters, Silicon Valley, CA',
      role: 'admin'
    });

    const ownerAlice = await User.create({
      name: 'Store Owner Alice Smith', // 23 chars (>= 20)
      email: 'alice@storeowner.com',
      password: passwordHash,
      address: '456 Owner Avenue, New York, NY',
      role: 'owner'
    });

    const ownerBob = await User.create({
      name: 'Store Owner Bob Johnson', // 23 chars (>= 20)
      email: 'bob@storeowner.com',
      password: passwordHash,
      address: '101 Owner Lane, Chicago, IL',
      role: 'owner'
    });

    const ownerCharlie = await User.create({
      name: 'Store Owner Charlie Brown', // 25 chars (>= 20)
      email: 'charlie@storeowner.com',
      password: passwordHash,
      address: '303 Owner Drive, San Francisco, CA',
      role: 'owner'
    });

    const userJohn = await User.create({
      name: 'Normal User Johnathon Doe', // 25 chars (>= 20)
      email: 'john@normaluser.com',
      password: passwordHash,
      address: '777 User Way, Los Angeles, CA',
      role: 'user'
    });

    const userJane = await User.create({
      name: 'Normal User Jane Elizabeth', // 26 chars (>= 20)
      email: 'jane@normaluser.com',
      password: passwordHash,
      address: '888 User Boulevard, Seattle, WA',
      role: 'user'
    });

    const userMichael = await User.create({
      name: 'Normal User Michael Jackson', // 27 chars (>= 20)
      email: 'michael@normaluser.com',
      password: passwordHash,
      address: '999 User Court, Miami, FL',
      role: 'user'
    });

    // 2. Create Stores
    console.log('Creating stores...');
    const storeAlice = await Store.create({
      name: "Alice's Premium Gourmet Coffee Shop", // 35 chars (>= 20)
      email: 'alice.coffee@store.com',
      address: '789 Coffee Lane, New York, NY',
      ownerId: ownerAlice.id
    });

    const storeBob = await Store.create({
      name: "Bob's Delicious Fresh Baked Goods", // 33 chars (>= 20)
      email: 'bob.bakery@store.com',
      address: '202 Bakery Boulevard, Chicago, IL',
      ownerId: ownerBob.id
    });

    const storeCharlie = await Store.create({
      name: "Charlie's Organic Juice and Smoothie Bar", // 40 chars (>= 20)
      email: 'charlie.juice@store.com',
      address: '404 Juice Street, San Francisco, CA',
      ownerId: ownerCharlie.id
    });

    // 3. Create Ratings
    console.log('Creating ratings...');
    // John rates
    await Rating.create({ userId: userJohn.id, storeId: storeAlice.id, rating: 5 });
    await Rating.create({ userId: userJohn.id, storeId: storeBob.id, rating: 4 });

    // Jane rates
    await Rating.create({ userId: userJane.id, storeId: storeAlice.id, rating: 4 });
    await Rating.create({ userId: userJane.id, storeId: storeCharlie.id, rating: 5 });

    // Michael rates
    await Rating.create({ userId: userMichael.id, storeId: storeBob.id, rating: 3 });
    await Rating.create({ userId: userMichael.id, storeId: storeCharlie.id, rating: 4 });

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
