import express from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import logger from '../../utils/logger.js';
import auth from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Validation middleware
const registerValidation = [
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('displayName').notEmpty().withMessage('Display name is required'),
];

const loginValidation = [
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
];

/**
 * @route   GET /api/auth/current
 * @desc    Get current user
 */
router.get('/current', auth, (req, res) => {
    res.json(req.user);
});

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 */
router.post('/register', registerValidation, async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password, displayName } = req.body;

        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        // Create new user
        user = new User({
            email,
            password,
            displayName,
        });

        await user.save();

        // Generate JWT token
        const token = jwt.sign(
            {
                user: {
                    id: user.id,
                    email: user.email,
                    displayName: user.displayName,
                },
            },
            process.env.JWT_SECRET || 'test-secret',
            { expiresIn: '1h' }
        );

        res.status(201).json({ token });
    } catch (err) {
        logger.error('Registration error:', err);
        res.status(500).json({ msg: 'Server error' });
    }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user with email and password
 */
router.post('/login', loginValidation, async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                user: {
                    id: user.id,
                    email: user.email,
                    displayName: user.displayName,
                },
            },
            process.env.JWT_SECRET || 'test-secret',
            { expiresIn: '1h' }
        );

        res.json({ token });
    } catch (err) {
        logger.error('Login error:', err);
        res.status(500).json({ msg: 'Server error' });
    }
});

// Error handler for authentication failures
router.use((err, req, res) => {
    logger.error('Auth error:', err);
    res.status(401).json({ msg: 'Authentication failed' });
});

export default router;
