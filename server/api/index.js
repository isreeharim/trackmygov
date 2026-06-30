// Vercel serverless entry point.
// Imports the Express app (which does NOT call .listen()) and exports it
// so Vercel can invoke it as a serverless function.

import 'dotenv/config';
import app from '../src/app.js';
import connectDB from '../src/config/db.js';

// Connect to MongoDB once (connection is cached across warm invocations).
let isConnected = false;
const ensureDB = async () => {
  if (!isConnected) {
    await connectDB();
    isConnected = true;
  }
};

// Vercel expects a default export of a Node.js request handler.
export default async (req, res) => {
  await ensureDB();
  app(req, res);
};
