require('dotenv').config();

const createHttpError = require('http-errors');
const app = require('./app');
const connectMongo = require('./db/initMongoConnection');

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required');
  }

  await connectMongo();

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