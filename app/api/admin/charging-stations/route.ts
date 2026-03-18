import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth-server"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import type { ChargingStation } from "@/lib/models/ChargingStation"

export async function GET() {
  try {
    const db = await getDatabase()
    const stations = await db.collection<ChargingStation>("charging_stations").find({}).toArray()
    return NextResponse.json({ stations })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch stations" },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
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
    const user = await db.collection("users").findOne({ _id: new ObjectId(decoded.userId) })
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const { id, ...stationData } = body

    if (id) {
      // Update existing station
      await db.collection<ChargingStation>("charging_stations").updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            ...stationData,
            updatedAt: new Date(),
          },
        },
      )
      return NextResponse.json({ message: "Station updated successfully" })
    } else {
      // Create new station
      const result = await db.collection<ChargingStation>("charging_stations").insertOne({
        ...stationData,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      return NextResponse.json({ message: "Station created successfully", id: result.insertedId })
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save station" },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest) {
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
    const user = await db.collection("users").findOne({ _id: new ObjectId(decoded.userId) })
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Station ID required" }, { status: 400 })
    }

    await db.collection("charging_stations").deleteOne({ _id: new ObjectId(id) })
    return NextResponse.json({ message: "Station deleted successfully" })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete station" },
      { status: 500 },
    )
  }
}
