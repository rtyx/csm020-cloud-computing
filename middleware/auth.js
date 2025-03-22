import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import logger from '../utils/logger.js';

const auth = async (req, res, next) => {
    try {
        // Get token from header
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res
                .status(401)
                .json({ msg: 'No token, authorization denied' });
        }

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'test-secret'
        );
        logger.debug('Decoded token:', decoded);

        // Find user by email instead of id
        const user = await User.findOne({ email: decoded.user.email });
        logger.debug('Found user:', user);

        if (!user) {
            return res.status(401).json({ msg: 'Token is not valid' });
        }

        req.user = user;
        next();
    } catch (err) {
        logger.error('Auth middleware error:', err);
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

export default auth;
