// import { type NextRequest, NextResponse } from "next/server"
// import { verifyToken } from "@/lib/auth-server"
// import { getDatabase } from "@/lib/mongodb"
// import type { Trip } from "@/lib/models/Trip"
// import { ObjectId } from "mongodb"
// import { calculateTripPlan } from "@/lib/utils/trip-calculator"
// import { runAgentPipeline } from "@/lib/utils/agents"

// export async function POST(request: NextRequest) {
//   try {
//     const token = request.cookies.get("auth-token")?.value
//     if (!token) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
//     }

//     const decoded = verifyToken(token)
//     if (!decoded) {
//       return NextResponse.json({ error: "Invalid token" }, { status: 401 })
//     }

//     const { vehicle, startLocation, endLocation } = await request.json()

//     if (!vehicle || !startLocation || !endLocation) {
//       return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
//     }

//     if (!startLocation.latitude || !startLocation.longitude || !endLocation.latitude || !endLocation.longitude) {
//       return NextResponse.json({ error: "Invalid location data" }, { status: 400 })
//     }

//     const db = await getDatabase()
//     const rawStations = await db.collection("charging_stations").find({}).toArray()
//     const chargingStations = rawStations.map((station: any) => ({
//       id: station.id || station._id?.toString(),
//       name: station.name,
//       latitude: station.location?.latitude,
//       longitude: station.location?.longitude,
//       chargerType: station.chargerType,
//       power: station.power,
//       availability: station.availability,
//       totalChargers: station.totalChargers,
//       pricePerUnit: station.pricePerUnit,
//       amenities: station.amenities || [],
//       rating: station.rating,
//       reviews: station.reviews,
//       location: station.location,
//     }))

//     const totalDistanceKm = Math.round(
//       // crude inline distance; calculateTripPlan will compute accurately again
//       Math.hypot(
//         (endLocation.latitude - startLocation.latitude) * 111,
//         (endLocation.longitude - startLocation.longitude) * 111,
//       ),
//     )

//     const agentResult = runAgentPipeline(vehicle, totalDistanceKm, chargingStations)

//     const tripPlan = calculateTripPlan(
//       vehicle,
//       startLocation.latitude,
//       startLocation.longitude,
//       endLocation.latitude,
//       endLocation.longitude,
//       agentResult.approvedStations,
//       startLocation.name,
//       endLocation.name,
//     )

//     const result = await db.collection<Trip>("trips").insertOne({
//       userId: new ObjectId(decoded.userId),
//       vehicleId: vehicle.id,
//       startLocation,
//       endLocation,
//       distance: tripPlan.totalDistance,
//       estimatedDuration: tripPlan.estimatedDuration,
//       requiredCharge: tripPlan.requiredCharge,
//       chargingStops: tripPlan.chargingStops.map((station: any) => station._id || station.id),
//       canCompleteTrip: tripPlan.canCompleteTrip,
//       // persist agents
//       agents: agentResult.status,
//       createdAt: new Date(),
//       updatedAt: new Date(),
//     })

//     return NextResponse.json({
//       tripId: result.insertedId,
//       tripPlan: {
//         ...tripPlan,
//         chargingStops: tripPlan.chargingStops.map((station: any) => ({
//           id: station.id,
//           _id: station.id,
//           name: station.name,
//           latitude: station.latitude,
//           longitude: station.longitude,
//           chargerType: station.chargerType,
//           power: station.power,
//           availability: station.availability,
//           totalChargers: station.totalChargers,
//           pricePerUnit: station.pricePerUnit,
//           amenities: station.amenities || [],
//           rating: station.rating,
//           reviews: station.reviews,
//           location: station.location,
//         })),
//       },
//       startLocation,
//       endLocation,
//       agents: agentResult.status,
//     })
//   } catch (error: any) {
//     console.error("[v0] Trip planning error:", error)
//     return NextResponse.json({ error: error.message || "Failed to plan trip" }, { status: 500 })
//   }
// }


import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth-server"
import { getDatabase } from "@/lib/mongodb"
import type { Trip } from "@/lib/models/Trip"
import { ObjectId } from "mongodb"
import { calculateTripPlan } from "@/lib/utils/trip-calculator"
import { runAgentPipeline } from "@/lib/utils/agents"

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

    const { vehicle, startLocation, endLocation } = await request.json()

    if (!vehicle || !startLocation || !endLocation) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (
      !startLocation.latitude ||
      !startLocation.longitude ||
      !endLocation.latitude ||
      !endLocation.longitude
    ) {
      return NextResponse.json({ error: "Invalid location data" }, { status: 400 })
    }

    // Calculate rough distance (used by optimization agent)
    const totalDistanceKm = Math.round(
      Math.hypot(
        (endLocation.latitude - startLocation.latitude) * 111,
        (endLocation.longitude - startLocation.longitude) * 111,
      ),
    )

    // Grid Agent removed → no charging station data
    const chargingStations: any[] = []

    // Optimization + EV pipeline still runs
    const agentResult = runAgentPipeline(
      vehicle,
      totalDistanceKm,
      chargingStations
    )

    // Trip calculation (no grid stops)
    const tripPlan = calculateTripPlan(
      vehicle,
      startLocation.latitude,
      startLocation.longitude,
      endLocation.latitude,
      endLocation.longitude,
      [], // no charging stations
      startLocation.name,
      endLocation.name,
    )

    const db = await getDatabase()

    const result = await db.collection<Trip>("trips").insertOne({
      userId: new ObjectId(decoded.userId),
      vehicleId: vehicle.id,
      startLocation,
      endLocation,
      distance: tripPlan.totalDistance,
      estimatedDuration: tripPlan.estimatedDuration,
      requiredCharge: tripPlan.requiredCharge,
      chargingStops: [], // grid removed
      canCompleteTrip: tripPlan.canCompleteTrip,
      // Keep only EV + Optimization status
      agents: {
        ev: agentResult.status?.ev ?? "EV analysis complete",
        optimization: agentResult.status?.optimization ?? "Optimization complete",
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({
      tripId: result.insertedId,
      tripPlan: {
        ...tripPlan,
        chargingStops: [],
      },
      startLocation,
      endLocation,
      agents: {
        ev: agentResult.status?.ev ?? "EV analysis complete",
        optimization: agentResult.status?.optimization ?? "Optimization complete",
      },
    })
  } catch (error: any) {
    console.error("Trip planning error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to plan trip" },
      { status: 500 }
    )
  }
}