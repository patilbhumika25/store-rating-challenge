const { Store, Rating, User } = require('../models');

const getMyStoreDashboard = async (req, res) => {
  try {
    const ownerId = parseInt(req.user.id, 10);
    const { sortBy, sortOrder } = req.query;

    // Find the store owned by this user
    const store = await Store.findOne({
      where: { ownerId }
    });

    if (!store) {
      return res.status(200).json({
        success: true,
        hasStore: false,
        message: 'No store associated with this account. Please contact an administrator.',
        data: null
      });
    }

    // Find all ratings for this store
    const ratings = await Rating.findAll({
      where: { storeId: store.id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    // Calculate Average Rating
    const totalRatings = ratings.length;
    const sumRatings = ratings.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalRatings > 0 
      ? parseFloat((sumRatings / totalRatings).toFixed(2)) 
      : 0;

    // Map ratings to a cleaner structure
    let formattedRatings = ratings.map(r => ({
      id: r.id,
      rating: r.rating,
      createdAt: r.createdAt,
      user: {
        id: r.user ? r.user.id : null,
        name: r.user ? r.user.name : 'Unknown User',
        email: r.user ? r.user.email : 'N/A'
      }
    }));

    // Handle sorting on formatted ratings
    if (sortBy) {
      const isDesc = sortOrder === 'desc';
      formattedRatings.sort((a, b) => {
        let valA, valB;
        if (sortBy === 'name') {
          valA = a.user.name.toLowerCase();
          valB = b.user.name.toLowerCase();
        } else if (sortBy === 'email') {
          valA = a.user.email.toLowerCase();
          valB = b.user.email.toLowerCase();
        } else if (sortBy === 'rating') {
          valA = a.rating;
          valB = b.rating;
        } else {
          valA = new Date(a.createdAt);
          valB = new Date(b.createdAt);
        }

        if (valA < valB) return isDesc ? 1 : -1;
        if (valA > valB) return isDesc ? -1 : 1;
        return 0;
      });
    }

    return res.json({
      success: true,
      hasStore: true,
      data: {
        store: {
          id: store.id,
          name: store.name,
          email: store.email,
          address: store.address
        },
        averageRating,
        totalRatings,
        ratings: formattedRatings
      }
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

module.exports = {
  getMyStoreDashboard
};
