const Post = require('../models/Post');

/**
 * Create a new post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.createPost = async (req, res) => {
  try {
    const { title, description } = req.body;

    // Input validation
    if (!title || !description) {
      return res.status(400).json({ msg: 'Please provide both title and description' });
    }

    if (title.length > 100) {
      return res.status(400).json({ msg: 'Title cannot exceed 100 characters' });
    }

    if (description.length > 1000) {
      return res.status(400).json({ msg: 'Description cannot exceed 1000 characters' });
    }

    // Create new post
    const post = new Post({
      title,
      description,
      owner: req.user.id
    });

    await post.save();

    // Populate owner details
    await post.populate('owner', 'displayName email');

    res.status(201).json(post);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
};

/**
 * Get all posts
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 }) // Sort by newest first
      .populate('owner', 'displayName email');
    
    res.json(posts);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
};

/**
 * Get a single post by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('owner', 'displayName email');

    if (!post) {
      return res.status(404).json({ msg: 'Post not found' });
    }

    res.json(post);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Post not found' });
    }
    res.status(500).json({ msg: 'Server Error' });
  }
}; 