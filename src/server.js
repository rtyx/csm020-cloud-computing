import * as dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import connectDB from './config/db.js';
import logger from '../utils/logger.js';

const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB()
    .then(() => logger.info('MongoDB Connected'))
    .catch((err) => logger.error(err));

// Start server
app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
});
