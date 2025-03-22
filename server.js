require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB()
    .then(() => logger.info('MongoDB Connected'))
    .catch((err) => logger.error(err));

// Start server
app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
});
