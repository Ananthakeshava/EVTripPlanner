import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth-server"
import { getDatabase } from "@/lib/mongodb"
import type { Vehicle } from "@/lib/models/Vehicle"
import { ObjectId } from "mongodb"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { make, model, year, batteryCapacity, currentCharge, efficiency } = await request.json()

    if (!make || !model || !year || !batteryCapacity || currentCharge === undefined || !efficiency) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const range = Math.round(batteryCapacity * efficiency * (currentCharge / 100))

    const db = await getDatabase()
    const result = await db.collection<Vehicle>("vehicles").updateOne(
      {
        _id: new ObjectId(params.id),
        userId: new ObjectId(decoded.userId),
      },
      {
        $set: {
          make,
          model,
          year: Number.parseInt(year),
          batteryCapacity: Number.parseFloat(batteryCapacity),
          currentCharge: Number.parseFloat(currentCharge),
          efficiency: Number.parseFloat(efficiency),
          range,
          updatedAt: new Date(),
        },
      },
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Vehicle updated successfully" })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update vehicle" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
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
    const result = await db.collection<Vehicle>("vehicles").deleteOne({
      _id: new ObjectId(params.id),
      userId: new ObjectId(decoded.userId),
    })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Vehicle deleted successfully" })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete vehicle" }, { status: 500 })
  }
}
