import express from 'express';
import cors from 'cors';
import passport from 'passport';
import swaggerUi from 'swagger-ui-express';
import connectDB from './config/db.js';
import logger from '../utils/logger.js';
import { configurePassport } from './config/passport.js';
import { swaggerSpec } from './config/swagger.js';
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

// Passport middleware (without session)
app.use(passport.initialize());

// Swagger UI
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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
