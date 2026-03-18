import { getDatabase } from "../lib/mongodb";

async function main() {
  try {
    const db = await getDatabase();
    const data = await db.collection("charging_stations").find({}).toArray();
    console.log("✅ Connected to DB, found", data.length, "stations");
    console.log(data);
  } catch (err) {
    console.error("❌ Error connecting:", err);
  } finally {
    process.exit(0);
  }
}

main();