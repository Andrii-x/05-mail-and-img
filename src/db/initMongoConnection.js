const mongoose = require('mongoose');

async function connectMongo() {
  const mongoUrl = process.env.MONGO_URL;
  if (!mongoUrl) {
    throw new Error('MONGO_URL is required');
  }

  await mongoose.connect(mongoUrl);
  console.log('Connected to MongoDB');
}

module.exports = connectMongo;