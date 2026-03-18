import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth-server"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function GET() {
  try {
    const cookieStore = cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const db = await getDatabase()
    const userObjectId = new ObjectId(decoded.userId)

    // Get user data
    const user = await db.collection("users").findOne({ _id: userObjectId })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get vehicle stats
    const vehicles = await db.collection("vehicles").find({ userId: userObjectId }).toArray()
    const totalVehicles = vehicles.length
    const averageBatteryLevel =
      vehicles.length > 0
        ? Math.round(vehicles.reduce((sum: number, v: any) => sum + v.currentCharge, 0) / vehicles.length)
        : 0

    // Get trip stats
    const trips = await db.collection("trips").find({ userId: userObjectId }).toArray()
    const totalTripsPlanned = trips.length
    const totalDistanceTraveled = trips.reduce((sum: number, trip: any) => sum + trip.distance, 0)

    // Get recent trips
    const recentTrips = await db
      .collection("trips")
      .find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray()

    return NextResponse.json({
      stats: {
        totalVehicles,
        averageBatteryLevel,
        totalTripsPlanned,
        totalDistanceTraveled: Math.round(totalDistanceTraveled),
      },
      recentTrips: recentTrips.map((trip) => ({
        ...trip,
        _id: trip._id.toString(),
        createdAt: trip.createdAt.toISOString(),
      })),
      user: {
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error("Dashboard API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
