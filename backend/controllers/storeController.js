const { Op } = require('sequelize');
const sequelize = require('../config/db');
const { Store, Rating, User } = require('../models');

// 1. Get Stores for Normal Users (with search, average rating, and user's own rating)
const getStoresForUser = async (req, res) => {
  try {
    const { name, address, sortBy, sortOrder } = req.query;
    const userId = parseInt(req.user.id, 10);

    const whereClause = {};
    if (name) whereClause.name = { [Op.like]: `%${name}%` };
    if (address) whereClause.address = { [Op.like]: `%${address}%` };

    // Fetch stores
    const stores = await Store.findAll({
      where: whereClause,
      attributes: {
        include: [
          // Subquery for overall average rating
          [
            sequelize.literal(`(
              SELECT AVG(rating)
              FROM Ratings AS r
              WHERE r.storeId = Store.id
            )`),
            'averageRating'
          ],
          // Subquery for this specific user's rating
          [
            sequelize.literal(`(
              SELECT rating
              FROM Ratings AS r
              WHERE r.storeId = Store.id AND r.userId = ${userId}
            )`),
            'userRating'
          ]
        ]
      },
      order: sortBy && ['name', 'address'].includes(sortBy) 
        ? [[sortBy, sortOrder === 'desc' ? 'DESC' : 'ASC']]
        : [['name', 'ASC']] // Default sort by name ascending
    });

    // Format computed attributes and handle computed sort
    let formattedStores = stores.map(store => {
      const s = store.toJSON();
      s.averageRating = s.averageRating ? parseFloat(parseFloat(s.averageRating).toFixed(2)) : 0;
      s.userRating = s.userRating ? parseInt(s.userRating, 10) : null;
      return s;
    });

    // Handle sorting by computed rating if requested
    if (sortBy === 'averageRating') {
      const isDesc = sortOrder === 'desc';
      formattedStores.sort((a, b) => {
        return isDesc 
          ? b.averageRating - a.averageRating 
          : a.averageRating - b.averageRating;
      });
    }

    return res.json({
      success: true,
      data: formattedStores
    });
  } catch (error) {
    console.error('Get stores for user error:', error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// 2. Submit or Modify Store Rating
const rateStore = async (req, res) => {
  try {
    const storeId = parseInt(req.params.id, 10);
    const userId = parseInt(req.user.id, 10);
    const { rating } = req.body;

    const parsedRating = parseInt(rating, 10);
    if (isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5.' });
    }

    // Verify store exists
    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ success: false, message: 'Store not found.' });
    }

    // Check if rating already exists
    const existingRating = await Rating.findOne({
      where: { userId, storeId }
    });

    if (existingRating) {
      // Modify rating
      existingRating.rating = parsedRating;
      await existingRating.save();
      return res.json({
        success: true,
        message: 'Rating modified successfully.',
        data: existingRating
      });
    } else {
      // Create rating
      const newRating = await Rating.create({
        userId,
        storeId,
        rating: parsedRating
      });
      return res.status(201).json({
        success: true,
        message: 'Rating submitted successfully.',
        data: newRating
      });
    }
  } catch (error) {
    console.error('Rate store error:', error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

module.exports = {
  getStoresForUser,
  rateStore
};
