import mongoose from "mongoose";
import { initLocalStore } from "./localStore.js";

let usingLocal = false;

export const isLocalDB = () => usingLocal;

function isPlaceholderUri(uri) {
  return !uri || uri.includes("YOUR_USER") || uri.includes("YOUR_CLUSTER") || uri.includes("YOUR_PASSWORD");
}

export async function connectDB() {
  const uri = (process.env.MONGODB_URI || "").trim();
  const forceLocal = process.env.USE_LOCAL_DB === "true";

  if (forceLocal || isPlaceholderUri(uri)) {
    usingLocal = true;
    await initLocalStore();
    console.log("Local JSON database ready at server/data/local-db.json");
    console.log("Demo account: demo@fintrack.app / DemoPass123!");
    return;
  }

  await mongoose.connect(uri);
  usingLocal = false;
  console.log("MongoDB Atlas connected");
}
