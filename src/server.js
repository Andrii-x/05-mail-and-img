import 'dotenv/config';
import cookieParser from 'cookie-parser';
import createHttpError from 'http-errors';
import app from './app.js';
import connectMongoDB from './db/connectMongoDB.js';
import notFoundHandler from './middleware/notFoundHandler.js';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import notesRoutes from './routes/notesRoutes.js';
import userRoutes from './routes/userRoutes.js';

app.use(cookieParser());
app.use('/auth', authRoutes);
app.use('/notes', notesRoutes);
app.use('/users', userRoutes);
app.use(notFoundHandler);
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