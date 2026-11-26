
const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

router.get('/', (req, res) => {
  const dbConnected =
    mongoose.connection.readyState === 1;

  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    message: dbConnected
      ? 'Chat application backend is running'
      : 'MongoDB is not connected',
    database: dbConnected ? 'Connected' : 'Disconnected',
    server: 'Running',
    timestamp: new Date()
  });
});

module.exports = router;
