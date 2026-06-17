const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Rating = sequelize.define('Rating', {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: 'user_store_rating'
  },
  storeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: 'user_store_rating'
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: {
        args: [1],
        msg: 'Rating must be at least 1.'
      },
      max: {
        args: [5],
        msg: 'Rating cannot exceed 5.'
      }
    }
  }
}, {
  timestamps: true
});

module.exports = Rating;
