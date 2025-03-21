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
      .sort({ likesCount: -1, createdAt: -1 })
      .populate('owner', 'displayName email')
      .populate('likes', 'displayName email');
    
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

/**
 * Update a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updatePost = async (req, res) => {
  try {
    const { title, description } = req.body;
    
    // Find post
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: 'Post not found' });
    }

    // Check ownership
    if (post.owner.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to update this post' });
    }

    // Validate input
    if (title && title.length > 100) {
      return res.status(400).json({ msg: 'Title cannot exceed 100 characters' });
    }

    if (description && description.length > 1000) {
      return res.status(400).json({ msg: 'Description cannot exceed 1000 characters' });
    }

    // Update fields if provided
    if (title) post.title = title;
    if (description) post.description = description;

    await post.save();
    await post.populate('owner', 'displayName email');

    res.json(post);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Post not found' });
    }
    res.status(500).json({ msg: 'Server Error' });
  }
};

/**
 * Delete a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: 'Post not found' });
    }

    // Check ownership
    if (post.owner.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to delete this post' });
    }

    await post.deleteOne();

    res.json({ msg: 'Post deleted' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Post not found' });
    }
    res.status(500).json({ msg: 'Server Error' });
  }
};

/**
 * Toggle like on a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: 'Post not found' });
    }

    // Check if user is the post owner
    if (post.owner.toString() === req.user.id) {
      return res.status(400).json({ msg: 'You cannot like your own post' });
    }

    // Check if user has already liked the post
    const likeIndex = post.likes.findIndex(
      like => like.toString() === req.user.id
    );

    if (likeIndex > -1) {
      // User has already liked the post, so unlike it
      post.likes.splice(likeIndex, 1);
      post.likesCount = post.likes.length;
    } else {
      // Add like
      post.likes.push(req.user.id);
      post.likesCount = post.likes.length;
    }

    await post.save();

    // Populate owner details and return updated post
    await post.populate('owner', 'displayName email');
    await post.populate('likes', 'displayName email');

    res.json(post);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Post not found' });
    }
    res.status(500).json({ msg: 'Server Error' });
  }
}; 