const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
    try {
        // Skip connection if we're running tests (handled by test setup)
        if (process.env.NODE_ENV === 'test') {
            return;
        }

        const dbURI =
            process.env.MONGODB_URI || 'mongodb://localhost:27017/miniwall';
        await mongoose.connect(dbURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        logger.info('MongoDB Connected...');
    } catch (err) {
        logger.error('MongoDB connection error:', err);
        process.exit(1);
    }
};

module.exports = connectDB;
