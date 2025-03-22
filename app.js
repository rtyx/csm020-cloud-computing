const express = require('express');
const cors = require('cors');
const passport = require('passport');
const session = require('express-session');
const connectDB = require('./config/db');
const logger = require('./utils/logger');

const app = express();

// Connect to MongoDB
connectDB();

// Initialize passport config
require('./config/passport')(passport);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(
    session({
        secret: process.env.SESSION_SECRET || 'test-secret',
        resave: false,
        saveUninitialized: false,
    })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Routes
const authRoutes = require('./routes/auth');
const postsRoutes = require('./routes/posts');
const healthRoutes = require('./routes/health');

app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/health', healthRoutes);

// Comments routes (nested under posts)
app.use('/api/posts/:postId/comments', require('./routes/comments'));

// Error handling middleware
app.use((err, req, res) => {
    logger.error('Auth error:', err);
    res.status(500).json({ message: 'Server error' });
});

module.exports = app;
