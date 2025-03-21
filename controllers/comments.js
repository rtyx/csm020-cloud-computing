const Comment = require('../models/Comment');
const Post = require('../models/Post');

/**
 * Create a new comment on a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.createComment = async (req, res) => {
  try {
    const { content } = req.body;
    const postId = req.params.postId;

    // Input validation
    if (!content) {
      return res.status(400).json({ msg: 'Please provide comment content' });
    }

    if (content.length > 500) {
      return res.status(400).json({ msg: 'Comment cannot exceed 500 characters' });
    }

    // Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ msg: 'Post not found' });
    }

    // Check if user is trying to comment on their own post
    if (post.owner.toString() === req.user.id) {
      return res.status(400).json({ msg: 'You cannot comment on your own post' });
    }

    // Create comment
    const comment = new Comment({
      content,
      post: postId,
      author: req.user.id
    });

    await comment.save();

    // Populate author details
    await comment.populate('author', 'displayName email');

    res.status(201).json(comment);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Post not found' });
    }
    res.status(500).json({ msg: 'Server Error' });
  }
}; 