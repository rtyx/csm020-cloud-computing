const express = require('express');
const router = express.Router({ mergeParams: true }); // to access params from parent router
const auth = require('../middleware/auth');
const {
  createComment,
  getComments,
  getComment,
  updateComment,
  deleteComment
} = require('../controllers/comments');

/**
 * @route   POST /api/posts/:postId/comments
 * @desc    Create a comment on a post
 * @access  Private
 */
router.post('/', auth, createComment);

/**
 * @route   GET /api/posts/:postId/comments
 * @desc    Get all comments for a post
 * @access  Public
 */
router.get('/', getComments);

/**
 * @route   GET /api/posts/:postId/comments/:commentId
 * @desc    Get a single comment
 * @access  Public
 */
router.get('/:commentId', getComment);

/**
 * @route   PUT /api/posts/:postId/comments/:commentId
 * @desc    Update a comment
 * @access  Private
 */
router.put('/:commentId', auth, updateComment);

/**
 * @route   DELETE /api/posts/:postId/comments/:commentId
 * @desc    Delete a comment
 * @access  Private
 */
router.delete('/:commentId', auth, deleteComment);

module.exports = router; 