const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createPost
} = require('../controllers/posts');

// Post routes
router.post('/', auth, createPost);

module.exports = router; 