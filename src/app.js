const cors = require('cors');
const express = require('express');
const createHttpError = require('http-errors');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_DOMAIN || '*' }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/auth', authRoutes);
app.use('/users', userRoutes);

app.use((req, res, next) => {
  next(createHttpError(404, 'Route not found'));
});

app.use(errorHandler);

module.exports = app;