import { Db, Document, MongoClient } from 'mongodb';

const options = {} as any;

let client: MongoClient | undefined;
let clientPromise: Promise<MongoClient> | undefined;

function ensureEnv() {
  if (!process.env.MONGODB_URI) {
    throw new Error('Please add your Mongo URI to .env or .env.local');
  }
}

function initClient(): Promise<MongoClient> {
  ensureEnv();
  const uri = process.env.MONGODB_URI as string;

  if (process.env.NODE_ENV === 'development') {
    const globalWithMongo = global as typeof globalThis & {
      _mongoClientPromise?: Promise<MongoClient>;
    };
    if (!globalWithMongo._mongoClientPromise) {
      const c = new (MongoClient as any)(uri, options) as MongoClient;
      globalWithMongo._mongoClientPromise =
        typeof (c as any).connect === 'function'
          ? (c as any).connect()
          : Promise.resolve(c);
      client = c;
    }
    return globalWithMongo._mongoClientPromise!;
  }

  const c = new (MongoClient as any)(uri, options) as MongoClient;
  client = c;
  return typeof (c as any).connect === 'function'
    ? (c as any).connect()
    : Promise.resolve(c);
}

function getClientPromiseInternal(): Promise<MongoClient> {
  if (!clientPromise) {
    clientPromise = initClient();
  }
  return clientPromise;
}

// Thenable default export for lazy initialization
const thenable: Promise<MongoClient> = {
  then: (resolve: any, reject: any) =>
    getClientPromiseInternal().then(resolve, reject),
} as any;

export default thenable;

export async function getDb(): Promise<Db> {
  const c = await getClientPromiseInternal();
  return c.db(process.env.MONGODB_DB_NAME || 'gazing_head');
}

export async function getCollection<T extends Document>(
  collectionName: string
) {
  const db = await getDb();
  return db.collection<T>(collectionName);
}
