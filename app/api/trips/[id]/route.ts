// import { NextResponse, type NextRequest } from "next/server"
// import { getDatabase } from "@/lib/mongodb"
// import { ObjectId } from "mongodb"

// export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
//   try {
//     const db = await getDatabase()
//     const trip = await db.collection("trips").findOne({ _id: new ObjectId(params.id) })
//     if (!trip) return NextResponse.json({ error: "Trip not found" }, { status: 404 })

//     const stopIds: string[] = Array.isArray(trip.chargingStops) ? trip.chargingStops : []
//     const stations = stopIds.length
//       ? await db
//           .collection("charging_stations")
//           .find({ $or: stopIds.map((sid) => ({ _id: new ObjectId(sid) })) })
//           .toArray()
//       : []

//     const chargingStops = stations.map((s: any) => ({
//       id: s.id || s._id?.toString(),
//       _id: s.id || s._id?.toString(),
//       name: s.name,
//       latitude: s.location?.latitude,
//       longitude: s.location?.longitude,
//       chargerType: s.chargerType,
//       power: s.power,
//       availability: s.availability,
//       totalChargers: s.totalChargers,
//       pricePerUnit: s.pricePerUnit,
//       amenities: s.amenities || [],
//       rating: s.rating,
//       reviews: s.reviews,
//       location: s.location,
//     }))

//     return NextResponse.json({
//       tripId: trip._id,
//       tripPlan: {
//         canCompleteTrip: trip.canCompleteTrip,
//         totalDistance: trip.distance,
//         estimatedDuration: trip.estimatedDuration,
//         requiredCharge: trip.requiredCharge,
//         chargingStops,
//         remainingCharge: 0,
//         message: trip.canCompleteTrip ? "Previously planned trip" : "Trip requires charging",
//       },
//       startLocation: trip.startLocation,
//       endLocation: trip.endLocation,
//       agents: trip.agents || null,
//     })
//   } catch (e: any) {
//     return NextResponse.json({ error: e.message || "Failed to load trip" }, { status: 500 })
//   }
// }

import { NextResponse, type NextRequest } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

/* =========================
   GET - Fetch Trip
   ========================= */

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabase()

    const trip = await db
      .collection("trips")
      .findOne({ _id: new ObjectId(params.id) })

    if (!trip) {
      return NextResponse.json(
        { error: "Trip not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      tripId: trip._id,
      tripPlan: {
        canCompleteTrip: trip.canCompleteTrip,
        totalDistance: trip.distance,
        estimatedDuration: trip.estimatedDuration,
        requiredCharge: trip.requiredCharge,
        remainingCharge: trip.remainingCharge || 0,
        message: trip.canCompleteTrip
          ? "Trip planned successfully"
          : "Trip cannot be completed with current charge",
      },
      startLocation: trip.startLocation,
      endLocation: trip.endLocation,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to load trip" },
      { status: 500 }
    )
  }
}

/* =========================
   POST - Create Trip
   ========================= */

export async function POST(req: NextRequest) {
  try {
    const db = await getDatabase()
    const body = await req.json()

    const {
      startLocation,
      endLocation,
      distance,
      estimatedDuration,
      requiredCharge,
      canCompleteTrip,
      remainingCharge = 0,
    } = body

    const result = await db.collection("trips").insertOne({
      startLocation,
      endLocation,
      distance,
      estimatedDuration,
      requiredCharge,
      canCompleteTrip,
      remainingCharge,
      createdAt: new Date(),
    })

    return NextResponse.json({
      message: "Trip created successfully",
      tripId: result.insertedId,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create trip" },
      { status: 500 }
    )
  }
}