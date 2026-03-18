import fs from "node:fs"
import path from "node:path"
import { MongoClient } from "mongodb"

const MONGO_URI = "mongodb+srv://ananthakeshavap_db_user:Himalayan450@cluster0.1c8llbb.mongodb.net/?appName=Cluster0"
const DB_NAME = "ev_trip_planner"

function loadPresets() {
  const file = path.join(process.cwd(), "scripts/presets/charging-stations.json")
  const raw = fs.readFileSync(file, "utf8")
  return JSON.parse(raw)
}

async function seedChargingStations() {
  let client
  try {
    client = new MongoClient(MONGO_URI, {})
    await client.connect()
  } catch (err) {
    console.error("Could not connect to database:", err)
    process.exit(1)
  }
  const db = client.db(DB_NAME)
  const presets = loadPresets()
  const collection = db.collection("charging_stations")
  const existingStations = await collection.find({}).toArray()
  const existingIds = new Set(existingStations.map((s) => s.id || s._id || ""))
  let added = 0, skipped = 0
  for (const station of presets) {
    if (existingIds.has(station.id)) {
      skipped++
      continue
    }
    await collection.insertOne({ ...station, createdAt: new Date(), updatedAt: new Date() })
    added++
    console.log(`Added: ${station.name} (${station.location.city})`)
  }
  const total = await collection.countDocuments()
  console.log(`\nSeed complete: Added ${added}, skipped ${skipped}, total in DB: ${total}`)
  await client.close()
  process.exit(0)
}
seedChargingStations().catch(async (err) => {
  console.error("Seeding error:", err)
  process.exit(1)
})
