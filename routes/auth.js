const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');
const router = express.Router();
const auth = require('../middleware/auth');

/**
 * @route   GET /api/auth/google
 * @desc    Google auth
 */
router.get(
    '/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

/**
 * @route   GET /api/auth/google/callback
 * @desc    Google auth callback
 */
router.get('/google/callback', (req, res, next) => {
    passport.authenticate('google', { session: false }, (err, user) => {
        if (err || !user) {
            logger.error('Google authentication error:', err);
            return res.status(401).json({ msg: 'Authentication failed' });
        }

        try {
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

            // Send token in response
            res.json({ token });
        } catch (err) {
            logger.error('Token generation error:', err);
            res.status(401).json({ msg: 'Authentication failed' });
        }
    })(req, res, next);
});

/**
 * @route   GET /api/auth/logout
 * @desc    Logout user
 */
router.get('/logout', (req, res) => {
    req.logout((err) => {
        if (err) return res.status(500).json({ msg: 'Error logging out' });
        res.json({ msg: 'Logged out successfully' });
    });
});

/**
 * @route   GET /api/auth/current
 * @desc    Get current user
 */
router.get('/current', auth, (req, res) => {
    res.json(req.user);
});

// Error handler for authentication failures
router.use((err, req, res) => {
    logger.error('Auth error:', err);
    res.status(401).json({ msg: 'Authentication failed' });
});

module.exports = router;
