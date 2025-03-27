import express from 'express';
import auth from '../middleware/auth.js';
import {
    createPost,
    getPosts,
    getPost,
    updatePost,
    deletePost,
    likePost,
} from '../controllers/posts.js';
import {
    validatePost,
    validatePostId,
    handleValidationErrors,
} from '../middleware/validators/postValidators.js';

const router = express.Router();

/**
 * @route   POST /api/posts
 * @desc    Create a new post
 * @access  Private
 */
router.post('/', auth, validatePost, handleValidationErrors, createPost);

/**
 * @route   GET /api/posts
 * @desc    Get all posts
 * @access  Private
 */
router.get('/', auth, getPosts);

/**
 * @route   GET /api/posts/:id
 * @desc    Get a single post by ID
 * @access  Private
 */
router.get('/:id', auth, validatePostId, handleValidationErrors, getPost);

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
    likePost
);

export default router;
