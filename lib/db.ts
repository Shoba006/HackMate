import mongoose, { type Mongoose } from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hackmate';

declare global {
  var mongoose:
    | {
        conn: Mongoose | null;
        promise: Promise<Mongoose> | null;
      }
    | undefined;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const cachedRef = cached;

async function dbConnect() {
  if (cachedRef.conn) return cachedRef.conn;
  if (!cachedRef.promise) {
    cachedRef.promise = mongoose.connect(MONGODB_URI).then((m) => m);
  }
  cachedRef.conn = await cachedRef.promise;
  return cachedRef.conn;
}

export default dbConnect;