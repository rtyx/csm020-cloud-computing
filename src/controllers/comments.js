import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import logger from '../../utils/logger.js';

/**
 * Create a new comment on a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createComment = async (req, res) => {
    try {
        const { content } = req.body;
        const postId = req.params.postId;

        // Check if post exists
        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }

        // Check if user is trying to comment on their own post
        if (post.owner.toString() === req.user.id) {
            return res
                .status(400)
                .json({ msg: 'You cannot comment on your own post' });
        }

        // Create comment
        const comment = new Comment({
            content,
            post: postId,
            owner: req.user.id,
        });

        await comment.save();

        // Populate owner details
        await comment.populate('owner', 'displayName email');

        res.status(201).json(comment);
    } catch (err) {
        logger.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Post not found' });
        }
        res.status(500).json({ msg: 'Server Error' });
    }
};

/**
 * Get all comments for a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getComments = async (req, res) => {
    try {
        const postId = req.params.postId;

        // Check if post exists
        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }

        // Get comments for the post
        const comments = await Comment.find({ post: postId })
            .sort({ createdAt: -1 }) // Newest first
            .populate('owner', 'displayName email');

        res.json(comments);
    } catch (err) {
        logger.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Post not found' });
        }
        res.status(500).json({ msg: 'Server Error' });
    }
};

/**
 * Get a single comment
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId).populate(
            'owner',
            'displayName email'
        );

        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }

        // Check if comment belongs to the specified post
        if (comment.post.toString() !== req.params.postId) {
            return res
                .status(404)
                .json({ msg: 'Comment not found in this post' });
        }

        res.json(comment);
    } catch (err) {
        logger.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).json({ msg: 'Server Error' });
    }
};

/**
 * Update a comment
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateComment = async (req, res) => {
    try {
        const { content } = req.body;

        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }

        // Check if comment belongs to the specified post
        if (comment.post.toString() !== req.params.postId) {
            return res
                .status(404)
                .json({ msg: 'Comment not found in this post' });
        }

        // Check ownership
        if (comment.owner.toString() !== req.user.id) {
            return res
                .status(403)
                .json({ msg: 'Not authorized to update this comment' });
        }

        // Update comment
        comment.content = content;
        await comment.save();
        await comment.populate('owner', 'displayName email');

        res.json(comment);
    } catch (err) {
        logger.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).json({ msg: 'Server Error' });
    }
};

/**
 * Delete a comment
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }

        // Check if comment belongs to the specified post
        if (comment.post.toString() !== req.params.postId) {
            return res
                .status(404)
                .json({ msg: 'Comment not found in this post' });
        }

        // Check ownership
        if (comment.owner.toString() !== req.user.id) {
            return res
                .status(403)
                .json({ msg: 'Not authorized to delete this comment' });
        }

        await comment.deleteOne();

        res.json({ msg: 'Comment deleted' });
    } catch (err) {
        logger.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).json({ msg: 'Server Error' });
    }
};
