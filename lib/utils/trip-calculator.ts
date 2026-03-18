import type { Vehicle } from "@/lib/models/Vehicle"
import type { ChargingStation } from "@/lib/models/ChargingStation"

export interface TripSegment {
  from: { latitude: number; longitude: number; name: string }
  to: { latitude: number; longitude: number; name: string }
  distance: number
  chargeAtStart: number
  chargeAtEnd: number
  chargeUsed: number
  chargingStation?: ChargingStation
  chargeAfterCharging?: number
  chargingTime?: number // in minutes
}

export interface TripPlan {
  canCompleteTrip: boolean
  totalDistance: number
  estimatedDuration: number
  requiredCharge: number
  chargingStops: ChargingStation[]
  remainingCharge: number
  message: string
  segments: TripSegment[]
  route?: {
    startLocation: { latitude: number; longitude: number; name: string }
    endLocation: { latitude: number; longitude: number; name: string }
    waypoints: Array<{ latitude: number; longitude: number; name: string }>
  }
}

export function calculateDistance(point1: { lat: number; lng: number }, point2: { lat: number; lng: number }): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = ((point2.lat - point1.lat) * Math.PI) / 180
  const dLng = ((point2.lng - point1.lng) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((point1.lat * Math.PI) / 180) *
      Math.cos((point2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function calculateTripPlan(
  vehicle: Vehicle,
  startLat: number,
  startLon: number,
  endLat: number,
  endLon: number,
  chargingStations: ChargingStation[],
  sourceName?: string,
  destinationName?: string,
): TripPlan {
  const totalDistance = calculateDistance({ lat: startLat, lng: startLon }, { lat: endLat, lng: endLon })
  const estimatedDuration = Math.round((totalDistance / 50) * 60) // Assuming 50 km/h average speed, result in minutes

  // Calculate energy required for the trip
  const energyRequired = totalDistance / vehicle.efficiency // kWh needed
  const chargeRequired = (energyRequired / vehicle.batteryCapacity) * 100 // Percentage needed

  // Current available energy
  const currentEnergy = (vehicle.currentCharge / 100) * vehicle.batteryCapacity
  const maxRange = currentEnergy * vehicle.efficiency
  const safetyBuffer = 0.1 // 10% safety buffer
  const usableRange = maxRange * (1 - safetyBuffer)
  const minChargeThreshold = 10 // Minimum charge to maintain (10%)

  // Calculate maximum range based on battery capacity and efficiency
  const maxBatteryRange = vehicle.batteryCapacity * vehicle.efficiency
  const maxUsableRange = maxBatteryRange * 0.9 // Use 90% of max battery for safety

  // Check if trip can be completed without charging
  if (usableRange >= totalDistance) {
    const chargeUsed = chargeRequired
    const remainingCharge = Math.max(0, vehicle.currentCharge - chargeUsed)
    const segments: TripSegment[] = [
      {
        from: { latitude: startLat, longitude: startLon, name: sourceName || "Start" },
        to: { latitude: endLat, longitude: endLon, name: destinationName || "Destination" },
        distance: Math.round(totalDistance),
        chargeAtStart: vehicle.currentCharge,
        chargeAtEnd: Math.round(remainingCharge),
        chargeUsed: Math.round(chargeUsed),
      },
    ]
    return {
      canCompleteTrip: true,
      totalDistance: Math.round(totalDistance),
      estimatedDuration,
      requiredCharge: Math.round(chargeUsed),
      chargingStops: [],
      remainingCharge: Math.round(remainingCharge),
      segments,
      message: `Great! You can complete this trip without charging. You'll have ${Math.round(remainingCharge)}% battery remaining.`,
      route: {
        startLocation: { latitude: startLat, longitude: startLon, name: sourceName || "Start" },
        endLocation: { latitude: endLat, longitude: endLon, name: destinationName || "Destination" },
        waypoints: [],
      },
    }
  }

  // Find charging stations and plan route with segments
  const routePlan = planRouteWithCharging(
    { lat: startLat, lng: startLon },
    { lat: endLat, lng: endLon },
    chargingStations,
    vehicle,
    sourceName || "Start",
    destinationName || "Destination",
    usableRange,
    maxUsableRange,
    minChargeThreshold,
  )

  if (!routePlan.canComplete) {
    return {
      canCompleteTrip: false,
      totalDistance: Math.round(totalDistance),
      estimatedDuration,
      requiredCharge: Math.round(chargeRequired),
      chargingStops: [],
      remainingCharge: 0,
      segments: [],
      message: `Sorry, no charging stations found along your route. You need ${Math.round(totalDistance - usableRange)} km more range.`,
      route: {
        startLocation: { latitude: startLat, longitude: startLon, name: sourceName || "Start" },
        endLocation: { latitude: endLat, longitude: endLon, name: destinationName || "Destination" },
        waypoints: [],
      },
    }
  }

  const totalDuration = estimatedDuration + routePlan.totalChargingTime
  const finalRemainingCharge = routePlan.segments[routePlan.segments.length - 1]?.chargeAtEnd || 0

  return {
    canCompleteTrip: true,
    totalDistance: Math.round(totalDistance),
    estimatedDuration: Math.round(totalDuration),
    requiredCharge: Math.round(chargeRequired),
    chargingStops: routePlan.chargingStations,
    remainingCharge: Math.round(finalRemainingCharge),
    segments: routePlan.segments,
    message: `You'll need to charge at ${routePlan.chargingStations.length} station${routePlan.chargingStations.length > 1 ? "s" : ""} along the way.`,
    route: {
      startLocation: { latitude: startLat, longitude: startLon, name: sourceName || "Start" },
      endLocation: { latitude: endLat, longitude: endLon, name: destinationName || "Destination" },
      waypoints: routePlan.chargingStations.map((station) => ({
        latitude: station.latitude,
        longitude: station.longitude,
        name: station.name,
      })),
    },
  }
}

interface RoutePlan {
  canComplete: boolean
  segments: TripSegment[]
  chargingStations: ChargingStation[]
  totalChargingTime: number
}

function getStationId(station: ChargingStation): string {
  return station.id || station._id?.toString() || ""
}

function planRouteWithCharging(
  start: { lat: number; lng: number },
  end: { lat: number; lng: number },
  chargingStations: ChargingStation[],
  vehicle: Vehicle,
  startName: string,
  endName: string,
  initialUsableRange: number,
  maxUsableRange: number,
  minChargeThreshold: number,
): RoutePlan {
  const totalDistance = calculateDistance(start, end)
  const segments: TripSegment[] = []
  const selectedStations: ChargingStation[] = []
  const usedStationIds = new Set<string>()
  let currentCharge = vehicle.currentCharge
  let totalChargingTime = 0
  let currentPosition = start
  let currentPositionName = startName
  let distanceRemaining = totalDistance
  let maxIterations = 10 // Prevent infinite loops
  let iterations = 0

  while (distanceRemaining > 0 && iterations < maxIterations) {
    iterations++
    
    // Calculate current usable range based on current charge
    const currentEnergy = (currentCharge / 100) * vehicle.batteryCapacity
    const currentRange = currentEnergy * vehicle.efficiency * 0.9 // 90% safety buffer
    
    // Check if we can reach the destination with current charge
    if (currentRange >= distanceRemaining) {
      // Final segment to destination
      const chargeUsed = (distanceRemaining / vehicle.efficiency / vehicle.batteryCapacity) * 100
      const finalCharge = Math.max(0, currentCharge - chargeUsed)
      
      segments.push({
        from: { latitude: currentPosition.lat, longitude: currentPosition.lng, name: currentPositionName },
        to: { latitude: end.lat, longitude: end.lng, name: endName },
        distance: Math.round(distanceRemaining),
        chargeAtStart: Math.round(currentCharge),
        chargeAtEnd: Math.round(finalCharge),
        chargeUsed: Math.round(chargeUsed),
      })
      
      distanceRemaining = 0
      break
    }

    // Need to find a charging station
    // Estimate where we'll run out of charge (at 10% remaining)
    const targetChargeLevel = Math.max(minChargeThreshold, currentCharge - (currentRange / vehicle.efficiency / vehicle.batteryCapacity * 100))
    const targetRange = currentRange * 0.8 // Use 80% of range to find next station
    const segmentRatio = targetRange / totalDistance
    const targetLat = currentPosition.lat + (end.lat - currentPosition.lat) * segmentRatio
    const targetLng = currentPosition.lng + (end.lng - currentPosition.lng) * segmentRatio

    // Find nearest charging station to target point
    const nearbyStations = chargingStations
      .filter((station) => {
        const id = getStationId(station)
        if (usedStationIds.has(id)) return false
        // Check if station is between current position and destination
        const stationDistance = calculateDistance(currentPosition, { lat: station.latitude, lng: station.longitude })
        const stationToDest = calculateDistance({ lat: station.latitude, lng: station.longitude }, end)
        const currentToDest = calculateDistance(currentPosition, end)
        return stationDistance <= currentRange * 1.2 && stationDistance + stationToDest <= currentToDest * 1.3
      })
      .map((station) => ({
        station,
        distance: calculateDistance(currentPosition, { lat: station.latitude, lng: station.longitude }),
        distanceToDest: calculateDistance({ lat: station.latitude, lng: station.longitude }, end),
      }))
      .filter((s) => s.distance <= currentRange * 1.1) // Within 110% of current range
      .sort((a, b) => {
        // Prefer stations that are: 1) reachable, 2) closer to destination
        if (Math.abs(a.distance - currentRange * 0.7) < Math.abs(b.distance - currentRange * 0.7)) {
          return -1
        }
        return a.distanceToDest - b.distanceToDest
      })

    if (nearbyStations.length === 0) {
      // No suitable station found
      return {
        canComplete: false,
        segments,
        chargingStations: selectedStations,
        totalChargingTime,
      }
    }

    const selectedStation = nearbyStations[0].station
    const distanceToStation = nearbyStations[0].distance

    // Calculate charge used to reach station
    const chargeUsedToStation = (distanceToStation / vehicle.efficiency / vehicle.batteryCapacity) * 100
    const chargeAtStation = Math.max(0, currentCharge - chargeUsedToStation)

    // Determine optimal charge level at station (aim for 80% or enough to reach destination + buffer)
    const distanceFromStationToDest = nearbyStations[0].distanceToDest
    const chargeNeededFromStation = (distanceFromStationToDest / vehicle.efficiency / vehicle.batteryCapacity) * 100 * 1.2 // 20% buffer
    const optimalCharge = Math.min(80, Math.max(chargeAtStation + 30, chargeNeededFromStation + 10))
    const chargeToAdd = optimalCharge - chargeAtStation

    // Calculate charging time based on charger power
    // Charging efficiency: DC Fast (0.85), AC Level 2 (0.90)
    const chargingEfficiency = selectedStation.chargerType === "DC Fast" ? 0.85 : 0.90
    const energyNeeded = (chargeToAdd / 100) * vehicle.batteryCapacity
    const chargingTimeMinutes = Math.round((energyNeeded / (selectedStation.power * chargingEfficiency)) * 60)

    // Add segment to station
    segments.push({
      from: { latitude: currentPosition.lat, longitude: currentPosition.lng, name: currentPositionName },
      to: { latitude: selectedStation.latitude, longitude: selectedStation.longitude, name: selectedStation.name },
      distance: Math.round(distanceToStation),
      chargeAtStart: Math.round(currentCharge),
      chargeAtEnd: Math.round(chargeAtStation),
      chargeUsed: Math.round(chargeUsedToStation),
      chargingStation: selectedStation,
      chargeAfterCharging: Math.round(optimalCharge),
      chargingTime: chargingTimeMinutes,
    })

    selectedStations.push(selectedStation)
    usedStationIds.add(getStationId(selectedStation))
    totalChargingTime += chargingTimeMinutes
    currentCharge = optimalCharge
    currentPosition = { lat: selectedStation.latitude, lng: selectedStation.longitude }
    currentPositionName = selectedStation.name
    
    // Recalculate remaining distance from new position
    distanceRemaining = calculateDistance(currentPosition, end)
  }

  if (distanceRemaining > 0) {
    return {
      canComplete: false,
      segments,
      chargingStations: selectedStations,
      totalChargingTime,
    }
  }

  return {
    canComplete: true,
    segments,
    chargingStations: selectedStations,
    totalChargingTime,
  }
}
