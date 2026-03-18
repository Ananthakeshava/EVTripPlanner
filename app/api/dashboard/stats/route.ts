import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth-server"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const db = await getDatabase()
    const userId = new ObjectId(decoded.userId)

    // Get vehicle stats
    const vehicles = await db.collection("vehicles").find({ userId }).toArray()
    const totalVehicles = vehicles.length
    const averageBatteryLevel =
      vehicles.length > 0 ? Math.round(vehicles.reduce((sum, v) => sum + v.currentCharge, 0) / vehicles.length) : 0

    // Get trip stats
    const trips = await db.collection("trips").find({ userId }).toArray()
    const totalTripsPlanned = trips.length
    const totalDistanceTraveled = trips.reduce((sum, trip) => sum + trip.distance, 0)

    // Get recent trips
    const recentTrips = await db.collection("trips").find({ userId }).sort({ createdAt: -1 }).limit(5).toArray()

    return NextResponse.json({
      stats: {
        totalVehicles,
        averageBatteryLevel,
        totalTripsPlanned,
        totalDistanceTraveled: Math.round(totalDistanceTraveled),
      },
      recentTrips,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch dashboard data" }, { status: 500 })
  }
}
