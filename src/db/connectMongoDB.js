import mongoose from 'mongoose';

export async function connectMongoDB() {
  const mongoUrl = process.env.MONGO_URL;
  if (!mongoUrl) {
    throw new Error('MONGO_URL is required');
  }

  await mongoose.connect(mongoUrl);
  console.log('Connected to MongoDB');
}

export default connectMongoDB;