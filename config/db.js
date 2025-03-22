const mongoose = require('mongoose');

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

        console.log('MongoDB Connected...');
    } catch (err) {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    }
};

module.exports = connectDB;
