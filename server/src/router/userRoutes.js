
const express = require('express');

const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  getMyProfile,
  getAllUsers
} = require('../controller/userController');

// Protected profile API
router.get('/profile', authMiddleware, getMyProfile);

// GET /api/users
router.get('/', authMiddleware, getAllUsers);
module.exports = router;
