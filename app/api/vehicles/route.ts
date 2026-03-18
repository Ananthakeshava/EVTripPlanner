import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth-server"
import { getDatabase } from "@/lib/mongodb"
import type { Vehicle } from "@/lib/models/Vehicle"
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
    const vehicles = await db
      .collection<Vehicle>("vehicles")
      .find({ userId: new ObjectId(decoded.userId) })
      .toArray()

    return NextResponse.json({ vehicles })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch vehicles" }, { status: 500 })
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
      return NextResponse.json({ error: "Only admins can add vehicles" }, { status: 403 })
    }

    const { make, model, year, batteryCapacity, currentCharge, efficiency } = await request.json()

    if (!make || !model || !year || !batteryCapacity || currentCharge === undefined || !efficiency) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const range = Math.round(batteryCapacity * efficiency * (currentCharge / 100))

    const vehicle: Omit<Vehicle, "_id"> = {
      userId: new ObjectId(decoded.userId),
      make,
      model,
      year: Number.parseInt(year),
      batteryCapacity: Number.parseFloat(batteryCapacity),
      currentCharge: Number.parseFloat(currentCharge),
      efficiency: Number.parseFloat(efficiency),
      range,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection<Vehicle>("vehicles").insertOne(vehicle)

    return NextResponse.json({
      message: "Vehicle added successfully",
      vehicle: { ...vehicle, _id: result.insertedId },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to add vehicle" }, { status: 500 })
  }
}
