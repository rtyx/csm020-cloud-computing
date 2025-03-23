import express from 'express';
import cors from 'cors';
import passport from 'passport';
import session from 'express-session';
import connectDB from './config/db.js';
import logger from './utils/logger.js';
import { configurePassport } from './config/passport.js';
import authRoutes from './routes/auth.js';
import postsRoutes from './routes/posts.js';
import healthRoutes from './routes/health.js';
import commentsRoutes from './routes/comments.js';

const app = express();

// Connect to MongoDB
connectDB();

// Initialize passport config
configurePassport(passport);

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
app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/health', healthRoutes);

// Comments routes (nested under posts)
app.use('/api/posts/:postId/comments', commentsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    logger.error(err.stack);
    res.status(500).json({ message: 'Server error' });
});

export default app;
