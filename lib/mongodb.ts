import "server-only";
import { MongoClient, type Db } from "mongodb";

// One client per server instance: in dev, hot reload would otherwise open a new
// connection pool on every edit, so the promise is kept on globalThis.
const globalForMongo = globalThis as unknown as { _mongoClientPromise?: Promise<MongoClient> };

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  if (!globalForMongo._mongoClientPromise) {
    globalForMongo._mongoClientPromise = new MongoClient(uri).connect().catch((error) => {
      // Let the next call retry instead of caching a failed connection forever.
      globalForMongo._mongoClientPromise = undefined;
      throw error;
    });
  }

  const client = await globalForMongo._mongoClientPromise;
  return client.db(process.env.MONGODB_DB || "adimenai");
}
