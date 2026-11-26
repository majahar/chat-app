
const express = require('express');

const router = express.Router();

const {
  registerUser,
  loginUser
} = require('../controller/authController');

const validateRegistration = require('../middleware/validateRegistration');
const validateLogin = require('../middleware/validateLogin');

// Registration API
router.post(
  '/register',
  validateRegistration,
  registerUser
);

// Login API
router.post(
  '/login',
  validateLogin,
  loginUser
);

module.exports = router;
