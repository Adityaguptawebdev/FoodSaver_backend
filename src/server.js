import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import Donation from "./models/Donation.js";

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();

  // Sweep past-safe-window donations every 5 minutes so stale listings don't
  // stay claimable once the food is no longer considered safe to eat.
  setInterval(async () => {
    await Donation.updateMany(
      { status: "available", safeUntil: { $lt: new Date() } },
      { $set: { status: "expired" } }
    );
  }, 5 * 60 * 1000);

  app.listen(PORT, () => console.log(`Food Saver API running on port ${PORT}`));
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
