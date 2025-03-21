const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
require('dotenv').config();

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(express.json());
app.use(cors());

// Basic route
app.get('/', (req, res) => res.send('MiniWall API is running!'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`MiniWall up on port ${PORT}`));
