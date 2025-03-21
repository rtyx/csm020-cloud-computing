const express = require('express');
const router = express.Router({ mergeParams: true }); // to access params from parent router
const auth = require('../middleware/auth');
const { createComment } = require('../controllers/comments');

/**
 * @route   POST /api/posts/:postId/comments
 * @desc    Create a comment on a post
 * @access  Private
 */
router.post('/', auth, createComment);

module.exports = router; 