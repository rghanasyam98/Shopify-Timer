import "./dns.server";
import mongoose from "mongoose";

declare global {
  var mongooseGlobal: typeof mongoose | undefined;
  var mongoosePromise: Promise<typeof mongoose> | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "MONGODB_URI is not set. Add it to your .env file (e.g. mongodb+srv://...).",
  );
}

export async function connectMongo(): Promise<typeof mongoose> {
  if (global.mongooseGlobal) return global.mongooseGlobal;

  if (!global.mongoosePromise) {
    global.mongoosePromise = mongoose
      .connect(MONGODB_URI!, {
        dbName: "shpy",
        serverSelectionTimeoutMS: 10000,
      })
      .then((m) => {
        global.mongooseGlobal = m;
        console.log("[mongo] connected");
        return m;
      });
  }

  return global.mongoosePromise;
}

// Kick off the connection at module load; mongoose buffers ops until ready.
void connectMongo();

export default mongoose;
