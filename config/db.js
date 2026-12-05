// This file connects our app to MongoDB
const mongoose = require('mongoose');

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.log('MongoDB connection failed:', err.message);
    process.exit(1); // stop the server if database is not connected
  }
}

module.exports = connectDB;
