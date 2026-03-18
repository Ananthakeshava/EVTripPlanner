import type { ChargingStation } from "@/lib/models/ChargingStation"
import { PRESET_CHARGING_STATIONS } from "@/lib/constants/preset-data"

export function getChargingStationsForRoute(sourceName: string, destinationName: string): ChargingStation[] {
  // Map of cities to their charging stations
  const cityStationMap: Record<string, ChargingStation[]> = {}

  PRESET_CHARGING_STATIONS.forEach((station) => {
    const city = station.location.city
    if (!cityStationMap[city]) {
      cityStationMap[city] = []
    }
    cityStationMap[city].push(station)
  })

  // Get stations from source, destination, and intermediate route stations
  const sourceStations = cityStationMap[sourceName] || []
  const destinationStations = cityStationMap[destinationName] || []

  // Include route stations (highway stations between major cities)
  const routeStations = PRESET_CHARGING_STATIONS.filter(
    (station) =>
      station.id.includes("route") && station.location.city !== sourceName && station.location.city !== destinationName,
  )

  // Combine all stations
  const allStations = [...sourceStations, ...destinationStations, ...routeStations]
  const uniqueStations = Array.from(new Map(allStations.map((s) => [s.id, s])).values())

  return uniqueStations
}

export function filterStationsAlongRoute(
  stations: ChargingStation[],
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  maxDistance = 50, // km from route
): ChargingStation[] {
  return stations.filter((station) => {
    // Simple check: station should be roughly between start and end coordinates
    const stationLat = station.latitude
    const stationLng = station.longitude

    // Check if station is within bounding box of route
    const minLat = Math.min(startLat, endLat) - 0.5
    const maxLat = Math.max(startLat, endLat) + 0.5
    const minLng = Math.min(startLng, endLng) - 0.5
    const maxLng = Math.max(startLng, endLng) + 0.5

    return stationLat >= minLat && stationLat <= maxLat && stationLng >= minLng && stationLng <= maxLng
  })
}
