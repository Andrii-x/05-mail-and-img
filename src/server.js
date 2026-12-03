import 'dotenv/config';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import { errors } from 'celebrate';
import createHttpError from 'http-errors';
import { connectMongoDB } from './db/connectMongoDB.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './middleware/logger.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import authRoutes from './routes/authRoutes.js';
import notesRoutes from './routes/notesRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

app.use(logger);
app.use(
  cors({
    origin: process.env.FRONTEND_DOMAIN || true,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});
app.use(authRoutes);
app.use(notesRoutes);
app.use(userRoutes);
app.use(notFoundHandler);
app.use(errors());
app.use(errorHandler);

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required');
  }

  await connectMongoDB();

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

startServer().catch((error) => {
  const startupError = createHttpError.isHttpError(error)
    ? error
    : createHttpError(500, error.message);
  console.error(startupError.message);
  process.exitCode = 1;
});