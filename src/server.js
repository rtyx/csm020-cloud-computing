import * as dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';
import logger from '../utils/logger.js';

// Only load .env file in development
if (process.env.NODE_ENV !== 'production') {
    dotenv.config();
}

const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB()
    .then(() => logger.info('MongoDB Connected'))
    .catch((err) => logger.error(err));

// Start server
app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
    logger.info(`API URL: ${process.env.API_URL || 'http://localhost:3000'}`);
});
