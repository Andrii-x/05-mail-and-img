import cors from 'cors';
import express from 'express';
import logger from './middleware/logger.js';

const app = express();

app.use(logger);
app.use(
  cors({
    origin: process.env.FRONTEND_DOMAIN || true,
    credentials: true,
  }),
);
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

export default app;
