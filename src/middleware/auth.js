import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import logger from '../../utils/logger.js';

const auth = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.header('Authorization');
        if (!authHeader) {
            logger.error('No Authorization header found');
            return res.status(401).json({
                msg: 'No token, authorization denied',
                error: 'Missing Authorization header',
            });
        }

        if (!authHeader.startsWith('Bearer ')) {
            logger.error('Invalid Authorization header format:', authHeader);
            return res.status(401).json({
                msg: 'Invalid token format',
                error: 'Authorization header must start with "Bearer "',
            });
        }

        const token = authHeader.replace('Bearer ', '');
        if (!token) {
            logger.error('Empty token after Bearer prefix');
            return res.status(401).json({
                msg: 'No token, authorization denied',
                error: 'Empty token after Bearer prefix',
            });
        }

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'test-secret'
        );
        logger.debug('Decoded token:', decoded);

        if (!decoded.user || !decoded.user.email) {
            logger.error('Invalid token payload structure:', decoded);
            return res.status(401).json({
                msg: 'Invalid token structure',
                error: 'Token payload must contain user.email',
            });
        }

        // Find user by email
        const user = await User.findOne({ email: decoded.user.email });
        logger.debug('Found user:', user);

        if (!user) {
            logger.error('User not found for email:', decoded.user.email);
            return res.status(401).json({
                msg: 'Token is not valid',
                error: 'User not found',
            });
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (err) {
        logger.error('Auth middleware error:', err);
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({
                msg: 'Invalid token format',
                error: err.message,
            });
        }
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({
                msg: 'Token has expired',
                error: 'Token expiration time exceeded',
            });
        }
        res.status(401).json({
            msg: 'Token is not valid',
            error: err.message,
        });
    }
};

export default auth;
