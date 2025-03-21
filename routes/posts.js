const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createPost,
  getPosts,
  getPost
} = require('../controllers/posts');

/**
 * @route   POST /api/posts
 * @desc    Create a new post
 * @access  Private
 */
router.post('/', auth, createPost);

/**
 * @route   GET /api/posts
 * @desc    Get all posts 
 * @access  Public
 */
router.get('/', getPosts);

/**
 * @route   GET /api/posts/:id
 * @desc    Get a single post by ID
 * @access  Public
 */
router.get('/:id', getPost);

module.exports = router; 