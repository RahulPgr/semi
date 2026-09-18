const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const DB_NAME = "quickcourt";

async function connectDatabase() {
  if (
    mongoose.connection.readyState === 1 ||
    mongoose.connection.readyState === 2
  ) {
    return mongoose.connection;
  }

  const uri =
    process.env.MONGODB_URI ||
    process.env.MONGODB_ATLAS_URI ||
    "mongodb://127.0.0.1:27017/quickcourt";

  try {
    await mongoose.connect(uri, {
      dbName: DB_NAME,
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`Connected to MongoDB: ${uri}`);
    return mongoose.connection;
  } catch (error) {
    if (
      error.message?.includes("ECONNREFUSED") ||
      error.message?.includes("failed to connect") ||
      error.message?.includes("ENOTFOUND") ||
      error.message?.includes("bad auth")
    ) {
      if (process.env.MONGODB_URI || process.env.MONGODB_ATLAS_URI) {
        console.warn(
          "Configured MongoDB connection failed. Falling back to in-memory MongoDB for local development.",
        );
      }

      const memoryServer = await MongoMemoryServer.create();
      const fallbackUri = memoryServer.getUri();
      await mongoose.connect(fallbackUri, { dbName: DB_NAME });
      console.log(
        `MongoDB local server unavailable; using in-memory MongoDB: ${fallbackUri}`,
      );
      return mongoose.connection;
    }

    throw error;
  }
}

module.exports = { connectDatabase };
