import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/newtech_healthcare';
  const useMemory = process.env.USE_MEMORY_DB === 'true';

  if (!useMemory) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
      console.log(`MongoDB connected: ${uri}`);
      return { mode: 'mongodb', uri };
    } catch (err) {
      console.warn(`Primary MongoDB connection failed (${err.message}). Falling back to in-memory MongoDB...`);
    }
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: { launchTimeout: 30000 },
  });
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log(`MongoDB Memory Server connected: ${memUri}`);
  return { mode: 'memory', uri: memUri };
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

