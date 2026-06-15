import mongoose from 'mongoose';

let mongoMemoryServer;

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (uri) {
    try {
      await mongoose.connect(uri);
      console.log('MongoDB connected (external)');
      return;
    } catch (err) {
      console.warn('Failed to connect to external MongoDB, falling back to in-memory MongoDB.', err?.message || err);
    }
  } else {
    console.log('MONGO_URI not defined — starting in-memory MongoDB for development.');
  }

  // Fallback: start an in-memory MongoDB for local development/tests
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    mongoMemoryServer = await MongoMemoryServer.create();
    const memUri = mongoMemoryServer.getUri();
    await mongoose.connect(memUri);
    console.log('MongoDB connected (in-memory)');
  } catch (err) {
    console.error('Failed to start in-memory MongoDB:', err);
    throw err;
  }
}

export async function stopInMemoryMongo() {
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
}
