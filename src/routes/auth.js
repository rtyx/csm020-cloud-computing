import express from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import logger from '../../utils/logger.js';
import auth from '../middleware/auth.js';
import User from '../models/User.js';
import {
    registerValidation,
    loginValidation,
} from '../middleware/validators/authValidators.js';
import {
    getCurrentUser,
    register,
    login,
    handleAuthError,
} from '../controllers/auth.js';

const router = express.Router();

/**
 * @route   GET /api/auth/current
 * @desc    Get current user
 */
router.get('/current', auth, getCurrentUser);

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 */
router.post('/register', registerValidation, register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user with email and password
 */
router.post('/login', loginValidation, login);

// Error handler for authentication failures
router.use(handleAuthError);

export default router;
