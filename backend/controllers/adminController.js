const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/db');
const { User, Store, Rating } = require('../models');

// 1. Dashboard Stats
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    return res.json({
      success: true,
      data: {
        totalUsers,
        totalStores,
        totalRatings
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// 2. Add New User
const addUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    if (!role || !['admin', 'user', 'owner'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role provided.' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already in use.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      address,
      role
    });

    return res.status(201).json({
      success: true,
      message: 'User created successfully.',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Add user error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// 3. Add New Store
const addStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const existingStore = await Store.findOne({ where: { email } });
    if (existingStore) {
      return res.status(400).json({ success: false, message: 'Store email already in use.' });
    }

    if (ownerId) {
      // Validate owner exists and is an owner
      const owner = await User.findByPk(ownerId);
      if (!owner || owner.role !== 'owner') {
        return res.status(400).json({ success: false, message: 'Selected owner is invalid.' });
      }

      // Validate owner doesn't already own a store
      const ownedStore = await Store.findOne({ where: { ownerId } });
      if (ownedStore) {
        return res.status(400).json({ success: false, message: 'This owner already owns a store.' });
      }
    }

    const store = await Store.create({
      name,
      email,
      address,
      ownerId: ownerId || null
    });

    return res.status(201).json({
      success: true,
      message: 'Store created successfully.',
      data: store
    });
  } catch (error) {
    console.error('Add store error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// 4. View Users (normal & admin & owner) with filtering and sorting
const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy, sortOrder } = req.query;

    const whereClause = {};
    if (name) whereClause.name = { [Op.like]: `%${name}%` };
    if (email) whereClause.email = { [Op.like]: `%${email}%` };
    if (address) whereClause.address = { [Op.like]: `%${address}%` };
    if (role) whereClause.role = role;

    // Define Sorting
    const validSortFields = ['name', 'email', 'address', 'role', 'createdAt'];
    const orderField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const orderDirection = sortOrder === 'asc' ? 'ASC' : 'DESC';

    const users = await User.findAll({
      where: whereClause,
      attributes: {
        exclude: ['password'],
        include: [
          // Subquery to calculate the average rating of the store owned by the user (if role = owner)
          [
            sequelize.literal(`(
              SELECT AVG(r.rating)
              FROM Ratings AS r
              INNER JOIN Stores AS s ON s.id = r.storeId
              WHERE s.ownerId = User.id
            )`),
            'storeRating'
          ]
        ]
      },
      include: [
        {
          model: Store,
          as: 'ownedStore',
          attributes: ['id', 'name']
        }
      ],
      order: [[orderField, orderDirection]]
    });

    // Formatting storeRating to 2 decimal places if present
    const formattedUsers = users.map(user => {
      const u = user.toJSON();
      if (u.role === 'owner') {
        u.storeRating = u.storeRating ? parseFloat(parseFloat(u.storeRating).toFixed(2)) : 0;
      } else {
        delete u.storeRating;
      }
      return u;
    });

    return res.json({
      success: true,
      data: formattedUsers
    });
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// 5. View Stores with filtering and sorting
const getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy, sortOrder } = req.query;

    const whereClause = {};
    if (name) whereClause.name = { [Op.like]: `%${name}%` };
    if (email) whereClause.email = { [Op.like]: `%${email}%` };
    if (address) whereClause.address = { [Op.like]: `%${address}%` };

    // Define Sorting
    const validSortFields = ['name', 'email', 'address', 'createdAt'];
    const orderField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const orderDirection = sortOrder === 'desc' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where: whereClause,
      attributes: {
        include: [
          // Subquery to calculate store's average rating
          [
            sequelize.literal(`(
              SELECT AVG(rating)
              FROM Ratings AS r
              WHERE r.storeId = Store.id
            )`),
            'averageRating'
          ]
        ]
      },
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [[orderField, orderDirection]]
    });

    const formattedStores = stores.map(store => {
      const s = store.toJSON();
      s.averageRating = s.averageRating ? parseFloat(parseFloat(s.averageRating).toFixed(2)) : 0;
      return s;
    });

    return res.json({
      success: true,
      data: formattedStores
    });
  } catch (error) {
    console.error('Get stores error:', error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// 6. Get Available Store Owners (users with role='owner' without a store)
const getAvailableOwners = async (req, res) => {
  try {
    // Find all store owners
    const owners = await User.findAll({
      where: { role: 'owner' },
      attributes: ['id', 'name', 'email'],
      include: [
        {
          model: Store,
          as: 'ownedStore',
          attributes: ['id']
        }
      ]
    });

    // Filter owners who do not have an ownedStore
    const availableOwners = owners.filter(owner => !owner.ownedStore);

    return res.json({
      success: true,
      data: availableOwners
    });
  } catch (error) {
    console.error('Get available owners error:', error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

module.exports = {
  getDashboardStats,
  addUser,
  addStore,
  getUsers,
  getStores,
  getAvailableOwners
};
