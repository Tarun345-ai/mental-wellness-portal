require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const logger = require('./middleware/loggerMiddleware');

const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const articleRoutes = require('./routes/articleRoutes');
const centreRoutes = require('./routes/centreRoutes');
const wellnessCheckRoutes = require('./routes/wellnessCheckRoutes');

const app = express();
connectDB();

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(logger);

// Mount API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/articles', articleRoutes);
app.use('/api/v1/centres', centreRoutes);
app.use('/api/v1/check-in', wellnessCheckRoutes);

// Health Check Endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Mental Wellness Resource Portal API is running' });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK", service: "mental-wellness-backend" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));