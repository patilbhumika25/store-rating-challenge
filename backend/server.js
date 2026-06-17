const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const sequelize = require('./config/db');
require('./models'); // Loads models and associations

// Import Controllers & Middlewares
const authMiddleware = require('./middleware/authMiddleware');
const requireRole = require('./middleware/roleMiddleware');
const { validateUser, validateStore } = require('./middleware/validationMiddleware');

const authController = require('./controllers/authController');
const adminController = require('./controllers/adminController');
const storeController = require('./controllers/storeController');
const ownerController = require('./controllers/ownerController');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// ---------------- API Routes ----------------

// Auth Routes
app.post('/api/auth/register', validateUser, authController.register);
app.post('/api/auth/login', authController.login);
app.put('/api/auth/password', authMiddleware, validateUser, authController.updatePassword);

// Admin Routes (Admin only)
app.get('/api/admin/stats', authMiddleware, requireRole('admin'), adminController.getDashboardStats);
app.get('/api/admin/users', authMiddleware, requireRole('admin'), adminController.getUsers);
app.post('/api/admin/users', authMiddleware, requireRole('admin'), validateUser, adminController.addUser);
app.get('/api/admin/stores', authMiddleware, requireRole('admin'), adminController.getStores);
app.post('/api/admin/stores', authMiddleware, requireRole('admin'), validateStore, adminController.addStore);
app.get('/api/admin/available-owners', authMiddleware, requireRole('admin'), adminController.getAvailableOwners);

// Normal User Routes (User only)
app.get('/api/stores', authMiddleware, requireRole('user'), storeController.getStoresForUser);
app.post('/api/stores/:id/rate', authMiddleware, requireRole('user'), storeController.rateStore);

// Store Owner Routes (Owner only)
app.get('/api/owner/my-store', authMiddleware, requireRole('owner'), ownerController.getMyStoreDashboard);

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Database Sync and Server Startup
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Authenticate and sync models with database
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // sync DB schema
    await sequelize.sync({ alter: true });
    console.log('Database models synced.');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start the server:', error);
    process.exit(1);
  }
};

startServer();
