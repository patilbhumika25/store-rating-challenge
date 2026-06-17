const User = require('./User');
const Store = require('./Store');
const Rating = require('./Rating');

// Relationships
// A Store Owner User can own at most 1 Store.
User.hasOne(Store, { foreignKey: 'ownerId', as: 'ownedStore', onDelete: 'SET NULL' });
Store.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// Ratings associations
User.hasMany(Rating, { foreignKey: 'userId', onDelete: 'CASCADE' });
Rating.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Store.hasMany(Rating, { foreignKey: 'storeId', onDelete: 'CASCADE' });
Rating.belongsTo(Store, { foreignKey: 'storeId', as: 'store' });

module.exports = {
  User,
  Store,
  Rating
};
