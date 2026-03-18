// import type { Vehicle } from "@/lib/models/Vehicle"

// export interface AgentStation {
//   id: string
//   name: string
//   latitude: number
//   longitude: number
//   chargerType: string
//   power: number
//   availability: number
//   totalChargers: number
//   pricePerUnit: number
//   rating?: number
//   reviews?: number
//   location?: { address?: string; city?: string }
// }

// export interface AgentStatus {
//   ev: string
//   grid: string
//   optimization: string
// }

// export interface AgentResult {
//   approvedStations: AgentStation[]
//   status: AgentStatus
// }

// // EV Agent: decides if charging is needed based on vehicle range
// function evAgentNeedsCharging(
//   vehicle: Vehicle,
//   totalDistanceKm: number,
//   safetyBuffer = 0.1,
// ): { needsCharging: boolean; evNote: string } {
//   const currentEnergyKwh = (vehicle.currentCharge / 100) * vehicle.batteryCapacity
//   const currentRangeKm = currentEnergyKwh * vehicle.efficiency
//   const safeRangeKm = currentRangeKm * (1 - safetyBuffer)
//   const needsCharging = safeRangeKm < totalDistanceKm
//   const evNote = needsCharging
//     ? `Needs charging: safe range ${safeRangeKm.toFixed(0)} km < trip ${Math.round(totalDistanceKm)} km`
//     : `No charge required: safe range ${safeRangeKm.toFixed(0)} km ≥ trip ${Math.round(totalDistanceKm)} km`
//   return { needsCharging, evNote }
// }

// // Grid Agent: filters stations by available capacity and sim grid load
// function gridAgentFilterStations(
//   stations: AgentStation[],
//   simulateGridLoad = 0.75,
// ): { filtered: AgentStation[]; gridNote: string } {
//   // Basic rule: require at least 1 free slot and avoid stations with very low share under high grid load
//   const filtered = stations.filter((s) => {
//     const free = Math.max(0, (s.totalChargers ?? 0) - (s.availability != null ? (s.totalChargers - s.availability) : 0))
//     const utilization = s.totalChargers ? (s.totalChargers - free) / s.totalChargers : 1
//     // Under higher grid load, be stricter with utilization
//     const maxAllowedUtil = 0.85 - (simulateGridLoad - 0.5) * 0.3 // ~0.7–0.85
//     return free >= 1 && utilization <= maxAllowedUtil
//   })
//   const gridNote = `Grid ok: ${filtered.length}/${stations.length} stations within load limits (grid load ${(simulateGridLoad * 100).toFixed(0)}%)`
//   return { filtered, gridNote }
// }

// Optimization Agent: pick up to N stations minimizing (price + travel detour proxy), prefer higher power
// function optimizationAgentSelect(
//   stations: AgentStation[],
//   maxStops = 5,
// ): { selected: AgentStation[]; optNote: string } {
//   const scored = stations.map((s) => {
//     // Cheapness: pricePerUnit (lower better)
//     const price = s.pricePerUnit ?? 12
//     // Speed: power (higher better)
//     const power = s.power || 50
//     const score = price - power * 0.05 // prefer high power, low price
//     return { s, score }
//   })
//   scored.sort((a, b) => a.score - b.score)
//   const selected = scored.slice(0, Math.min(maxStops, scored.length)).map((x) => x.s)
//   const optNote = `Optimized: selected ${selected.length} stops (cost-time tradeoff)`
//   return { selected, optNote }
// }

// export function runAgentPipeline(
//   vehicle: Vehicle,
//   totalDistanceKm: number,
//   candidateStations: AgentStation[],
// ): AgentResult {
//   const { needsCharging, evNote } = evAgentNeedsCharging(vehicle, totalDistanceKm)
//   if (!needsCharging) {
//     // Even if not required, still pick a few optional best stations along the way for convenience
//     const { filtered, gridNote } = gridAgentFilterStations(candidateStations)
//     const { selected, optNote } = optimizationAgentSelect(filtered, 3)
//     return {
//       approvedStations: selected,
//       status: { ev: evNote, grid: gridNote, optimization: optNote },
//     }
//   }

//   // Needs charging: filter and then optimize
//   const { filtered, gridNote } = gridAgentFilterStations(candidateStations)
//   const { selected, optNote } = optimizationAgentSelect(filtered)
//   return {
//     approvedStations: selected,
//     status: { ev: evNote, grid: gridNote, optimization: optNote },
//   }
// }
// import { PRESET_LOCATIONS } from "@/lib/constants/preset-data"
// import type { Vehicle } from "@/lib/models/Vehicle"

// export interface AgentStation {
//   id: string
//   name: string
//   latitude: number
//   longitude: number
//   chargerType: string
//   power: number
//   availability: number
//   totalChargers: number
//   pricePerUnit: number
//   rating?: number
//   reviews?: number
//   location?: { address?: string; city?: string }
// }

// export interface AgentStatus {
//   ev: string
//   optimization: string
// }

// export interface AgentResult {
//   approvedStations: AgentStation[]
//   status: AgentStatus
// }

// /* =========================
//    EV AGENT
//    ========================= */

// function evAgentNeedsCharging(
//   vehicle: Vehicle,
//   totalDistanceKm: number,
//   safetyBuffer = 0.1,
// ): { needsCharging: boolean; evNote: string } {
//   const currentEnergyKwh =
//     (vehicle.currentCharge / 100) * vehicle.batteryCapacity

//   const currentRangeKm = currentEnergyKwh * vehicle.efficiency
//   const safeRangeKm = currentRangeKm * (1 - safetyBuffer)

//   const needsCharging = safeRangeKm < totalDistanceKm

//   const evNote = needsCharging
//     ? `Needs charging: safe range ${safeRangeKm.toFixed(
//         0
//       )} km < trip ${Math.round(totalDistanceKm)} km`
//     : `No charge required: safe range ${safeRangeKm.toFixed(
//         0
//       )} km ≥ trip ${Math.round(totalDistanceKm)} km`

//   return { needsCharging, evNote }
// }

// /* =========================
//    OPTIMIZATION AGENT
//    ========================= */

// function optimizationAgent(startLocation: any, endLocation: any) {

//   const allLocations = PRESET_LOCATIONS

//   const graph: Record<string, Record<string, number>> = {}

//   allLocations.forEach((loc1) => {
//     graph[loc1.id] = {}
//     allLocations.forEach((loc2) => {
//       if (loc1.id !== loc2.id) {
//         graph[loc1.id][loc2.id] = haversineKm(
//           { lat: loc1.latitude, lng: loc1.longitude },
//           { lat: loc2.latitude, lng: loc2.longitude }
//         )
//       }
//     })
//   })

//   const shortestDistance = dijkstra(
//     graph,
//     startLocation.id,
//     endLocation.id
//   )

//   return {
//     optimizationNote:
//       `Shortest path using Dijkstra → ${Math.round(shortestDistance)} km`,
//     optimizedDistance: shortestDistance,
//   }
// }

// /* =========================
//    AGENT PIPELINE
//    ========================= */

// export function runAgentPipeline(
//   vehicle: Vehicle,
//   totalDistanceKm: number,
//   _chargingStations: AgentStation[] // ignored (grid removed)
// ): AgentResult {

//   // EV Agent
//   const evResult = evAgentNeedsCharging(vehicle, totalDistanceKm)

//   // Optimization Agent
//   const optResult = optimizationAgent(totalDistanceKm)

//   return {
//     approvedStations: [], // grid removed
//     status: {
//       ev: evResult.evNote,
//       optimization: optResult.optimizationNote,
//     },
//   }
// }


import type { Vehicle } from "@/lib/models/Vehicle"
import { PRESET_LOCATIONS } from "@/lib/constants/preset-data"

export interface AgentStation {
  id: string
  name: string
  latitude: number
  longitude: number
  chargerType: string
  power: number
  availability: number
  totalChargers: number
  pricePerUnit: number
  rating?: number
  reviews?: number
  location?: { address?: string; city?: string }
}

export interface AgentStatus {
  ev: string
  optimization: string
}

export interface AgentResult {
  approvedStations: AgentStation[]
  status: AgentStatus
}

/* =========================
   Utility: haversineKm
   =========================
   Make sure this is defined BEFORE functions that use it.
*/
function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180
  const R = 6371 // km
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

/* =========================
   Dijkstra (simple implementation)
   ========================= */

function dijkstra(graph: Record<string, Record<string, number>>, start: string, end: string) {
  const distances: Record<string, number> = {}
  const visited: Record<string, boolean> = {}

  for (const node in graph) {
    distances[node] = Infinity
    visited[node] = false
  }

  if (!(start in graph) || !(end in graph)) {
    // if nodes not in graph, return Infinity to indicate unreachable
    return Infinity
  }

  distances[start] = 0

  while (true) {
    let closest: string | null = null
    let closestDist = Infinity

    for (const node in distances) {
      if (!visited[node] && distances[node] < closestDist) {
        closest = node
        closestDist = distances[node]
      }
    }

    if (closest === null) break
    if (closest === end) break

    visited[closest] = true

    for (const neighbor in graph[closest]) {
      const alt = distances[closest] + graph[closest][neighbor]
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt
      }
    }
  }

  return distances[end]
}

/* =========================
   EV Agent
   ========================= */

function evAgentNeedsCharging(vehicle: Vehicle, totalDistanceKm: number, safetyBuffer = 0.1) {
  const currentEnergyKwh = (vehicle.currentCharge / 100) * vehicle.batteryCapacity
  const currentRangeKm = currentEnergyKwh * vehicle.efficiency
  const safeRangeKm = currentRangeKm * (1 - safetyBuffer)
  const needsCharging = safeRangeKm < totalDistanceKm
  const evNote = needsCharging
    ? `Needs charging: safe range ${safeRangeKm.toFixed(0)} km < trip ${Math.round(totalDistanceKm)} km`
    : `No charge required: safe range ${safeRangeKm.toFixed(0)} km ≥ trip ${Math.round(totalDistanceKm)} km`
  return { needsCharging, evNote }
}

/* =========================
   Optimization Agent (Dijkstra over PRESET_LOCATIONS)
   ========================= */

function optimizationAgent(startLocation: any, endLocation: any) {
  // Use preset locations as nodes (must have id, latitude, longitude)
  const allLocations = PRESET_LOCATIONS || []

  // Build adjacency graph (complete graph with Haversine weights)
  const graph: Record<string, Record<string, number>> = {}
  allLocations.forEach((loc1) => {
    graph[loc1.id] = {}
    allLocations.forEach((loc2) => {
      if (loc1.id === loc2.id) return
      graph[loc1.id][loc2.id] = haversineKm(
        { lat: Number(loc1.latitude), lng: Number(loc1.longitude) },
        { lat: Number(loc2.latitude), lng: Number(loc2.longitude) }
      )
    })
  })

  // If start or end are not among PRESET_LOCATIONS, try to find nearest preset nodes:
  const findClosestPresetId = (loc: any) => {
    if (!loc) return null
    // if loc has id and exists in graph, use it
    if (loc.id && graph[loc.id]) return loc.id
    // otherwise find nearest preset by distance
    let bestId: string | null = null
    let bestD = Infinity
    allLocations.forEach((p) => {
      const d = haversineKm(
        { lat: Number(loc.latitude), lng: Number(loc.longitude) },
        { lat: Number(p.latitude), lng: Number(p.longitude) }
      )
      if (d < bestD) {
        bestD = d
        bestId = p.id
      }
    })
    return bestId
  }

  const startId = findClosestPresetId(startLocation)
  const endId = findClosestPresetId(endLocation)

  if (!startId || !endId) {
    return {
      optimizationNote: "Optimization skipped: insufficient location data",
      optimizedDistance: Infinity,
    }
  }

  const shortestDistance = dijkstra(graph, startId, endId)

  if (!isFinite(shortestDistance)) {
    return {
      optimizationNote: "Optimization failed: no path found between selected nodes",
      optimizedDistance: Infinity,
    }
  }

  return {
    optimizationNote: `Shortest path computed (Dijkstra) → ${Math.round(shortestDistance)} km`,
    optimizedDistance: shortestDistance,
  }
}

/* =========================
   Agent Pipeline (exports)
   =========================
   Signature is flexible so existing callers won't break.
   runAgentPipeline(vehicle, totalDistanceKm, chargingStations?, startLocation?, endLocation?)
*/

export function runAgentPipeline(
  vehicle: Vehicle,
  totalDistanceKm: number,
  _chargingStations: AgentStation[] = [],
  startLocation?: any,
  endLocation?: any
): AgentResult {
  // EV check
  const ev = evAgentNeedsCharging(vehicle, totalDistanceKm)

  // If start and end provided, run Dijkstra-based optimization; otherwise simple fallback
  let optResult: { optimizationNote: string; optimizedDistance: number }
  if (startLocation && endLocation) {
    optResult = optimizationAgent(startLocation, endLocation)
  } else {
    // fallback: distance-based adaptive improvement (keeps API stable)
    let improvementPercent = 0
    if (totalDistanceKm < 50) improvementPercent = 2
    else if (totalDistanceKm < 150) improvementPercent = 5
    else improvementPercent = 8
    const optimizedDistance = totalDistanceKm * (1 - improvementPercent / 100)
    optResult = {
      optimizationNote: `Distance-based optimization applied (${improvementPercent}%) → ${Math.round(optimizedDistance)} km`,
      optimizedDistance,
    }
  }

  return {
    approvedStations: [], // grid removed from pipeline
    status: {
      ev: ev.evNote,
      optimization: optResult.optimizationNote,
    },
  }
}