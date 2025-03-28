import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import logger from '../../utils/logger.js';
import User from '../models/User.js';

/**
 * Get current authenticated user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getCurrentUser = (req, res) => {
    res.json(req.user);
};

/**
 * Register a new user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const register = async (req, res) => {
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
};

/**
 * Login user with email and password
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const login = async (req, res) => {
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
};

/**
 * Error handler for authentication failures
 * @param {Object} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const handleAuthError = (err, req, res) => {
    logger.error('Auth error:', err);
    res.status(401).json({ msg: 'Authentication failed' });
};
