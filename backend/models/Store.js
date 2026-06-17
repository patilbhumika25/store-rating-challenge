const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Store = sequelize.define('Store', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: {
        args: [20, 60],
        msg: 'Store name must be between 20 and 60 characters.'
      }
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: {
      msg: 'Store email already in use.'
    },
    validate: {
      isEmail: {
        msg: 'Must be a valid email address.'
      }
    }
  },
  address: {
    type: DataTypes.STRING(400),
    allowNull: false,
    validate: {
      len: {
        args: [0, 400],
        msg: 'Store address cannot exceed 400 characters.'
      }
    }
  },
  ownerId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    unique: {
      msg: 'A store owner can only own one store.'
    }
  }
}, {
  timestamps: true
});

module.exports = Store;
