const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const router = express.Router();

/**
 * @route   GET /auth/google
 * @desc    Google auth
 */
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

/**
 * @route   GET /auth/google/callback
 * @desc    Google auth callback
 */
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    // Generate JWT token
    const token = jwt.sign(
      { id: req.user.id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Send token in response
    res.json({ token });
  }
);

/**
 * @route   GET /auth/logout
 * @desc    Logout user
 */
router.get('/logout', (req, res) => {
  req.logout();
  res.redirect('/');
});

/**
 * @route   GET /auth/current
 * @desc    Get current user
 */
router.get('/current', (req, res) => {
  res.json(req.user);
});

module.exports = router; 