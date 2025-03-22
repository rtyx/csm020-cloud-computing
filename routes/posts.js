const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
    createPost,
    getPosts,
    getPost,
    updatePost,
    deletePost,
    toggleLike,
} = require('../controllers/posts');
const {
    validatePost,
    validatePostId,
    handleValidationErrors,
} = require('../middleware/validators/postValidators');

/**
 * @route   POST /api/posts
 * @desc    Create a new post
 * @access  Private
 */
router.post('/', auth, validatePost, handleValidationErrors, createPost);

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
router.get('/:id', validatePostId, handleValidationErrors, getPost);

/**
 * @route   PUT /api/posts/:id
 * @desc    Update a post
 * @access  Private
 */
router.put(
    '/:id',
    auth,
    validatePostId,
    validatePost,
    handleValidationErrors,
    updatePost
);

/**
 * @route   DELETE /api/posts/:id
 * @desc    Delete a post
 * @access  Private
 */
router.delete('/:id', auth, validatePostId, handleValidationErrors, deletePost);

/**
 * @route   POST /api/posts/:id/like
 * @desc    Like or unlike a post
 * @access  Private
 */
router.post(
    '/:id/like',
    auth,
    validatePostId,
    handleValidationErrors,
    toggleLike
);

module.exports = router;
