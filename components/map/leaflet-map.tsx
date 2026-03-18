"use client"

import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

interface Location {
  lat: number
  lng: number
  name: string
}

interface ChargingStation {
  id: string
  name: string
  latitude: number
  longitude: number
  chargerType: string
  power: number
  availability: number
  totalChargers: number
  pricePerUnit: number
  amenities: string[]
  rating: number
  reviews: number
  location?: {
    address: string
    city: string
  }
}

interface LeafletMapProps {
  startLocation?: Location
  endLocation?: Location
  chargingStations?: ChargingStation[]
  className?: string
}

// Helper function to add markers and route when routing is not available
function addFallbackMarkersAndRoute(
  map: L.Map,
  startLocation: Location | undefined,
  endLocation: Location | undefined,
  chargingStations: ChargingStation[],
  markersRef: React.MutableRefObject<L.Marker[]>,
  bounds: L.LatLngBounds,
) {
  if (startLocation) {
    const startIcon = L.divIcon({
      html: `
        <div class="flex items-center justify-center w-8 h-8 bg-green-500 rounded-full border-2 border-white shadow-lg">
          <span class="text-white font-bold text-sm">S</span>
        </div>
      `,
      iconSize: [32, 32],
      className: "custom-marker",
    })

    const startMarker = L.marker([startLocation.lat, startLocation.lng], { icon: startIcon })
      .addTo(map)
      .bindPopup(`<div class="p-2"><strong>Start</strong><br/>${startLocation.name}</div>`)

    markersRef.current.push(startMarker)
    bounds.extend([startLocation.lat, startLocation.lng])
  }

  if (endLocation) {
    const endIcon = L.divIcon({
      html: `
        <div class="flex items-center justify-center w-8 h-8 bg-red-500 rounded-full border-2 border-white shadow-lg">
          <span class="text-white font-bold text-sm">E</span>
        </div>
      `,
      iconSize: [32, 32],
      className: "custom-marker",
    })

    const endMarker = L.marker([endLocation.lat, endLocation.lng], { icon: endIcon })
      .addTo(map)
      .bindPopup(`<div class="p-2"><strong>Destination</strong><br/>${endLocation.name}</div>`)

    markersRef.current.push(endMarker)
    bounds.extend([endLocation.lat, endLocation.lng])
  }

  chargingStations.forEach((station) => {
    const stationIcon = L.divIcon({
      html: `
        <div class="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-full border-2 border-white shadow-lg">
          <span class="text-white font-bold text-lg">⚡</span>
        </div>
      `,
      iconSize: [32, 32],
      className: "custom-marker",
    })

    const stationMarker = L.marker([station.latitude, station.longitude], { icon: stationIcon })
      .addTo(map)
      .bindPopup(`
        <div class="p-3 max-w-xs">
          <h3 class="font-semibold text-sm mb-2">${station.name}</h3>
          <p class="text-xs text-gray-600 mb-2">${station.location?.address || "Address not available"}</p>
          <div class="space-y-1 text-xs">
            <p><strong>Type:</strong> ${station.chargerType}</p>
            <p><strong>Power:</strong> ${station.power} kW</p>
            <p><strong>Available:</strong> ${station.availability}/${station.totalChargers}</p>
            <p><strong>Price:</strong> ₹${station.pricePerUnit}/unit</p>
            <p><strong>Rating:</strong> ${station.rating} ⭐ (${station.reviews} reviews)</p>
          </div>
        </div>
      `)

    markersRef.current.push(stationMarker)
    bounds.extend([station.latitude, station.longitude])
  })

  // Add simple polyline route
  if (startLocation && endLocation) {
    const routePoints: [number, number][] = [[startLocation.lat, startLocation.lng]]
    chargingStations.forEach((station) => {
      routePoints.push([station.latitude, station.longitude])
    })
    routePoints.push([endLocation.lat, endLocation.lng])

    L.polyline(routePoints, {
      color: "#10b981",
      weight: 4,
      opacity: 0.8,
      dashArray: "5, 5",
    }).addTo(map)
  }
}

export function LeafletMap({ startLocation, endLocation, chargingStations = [], className }: LeafletMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])
  const routingControlRef = useRef<any>(null)

  useEffect(() => {
    if (!mapRef.current) return

    // Inject CSS for routing machine if not already present
    if (typeof window !== "undefined") {
      if (!document.querySelector('link[href*="leaflet-routing-machine"]')) {
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet-routing-machine/dist/leaflet-routing-machine.css"
        link.crossOrigin = ""
        document.head.appendChild(link)
      }
    }

    // Load Leaflet Routing Machine dynamically
    const loadRoutingMachine = async () => {
      if (typeof window === "undefined") return

      // Check if routing machine is already loaded
      if ((window as any).L && (window as any).L.Routing) {
        return (window as any).L
      }

      // Load the script if not already loaded
      return new Promise((resolve, reject) => {
        if (document.querySelector('script[src*="leaflet-routing-machine"]')) {
          // Script already exists, wait for it to load
          const checkInterval = setInterval(() => {
            if ((window as any).L && (window as any).L.Routing) {
              clearInterval(checkInterval)
              resolve((window as any).L)
            }
          }, 100)
          setTimeout(() => {
            clearInterval(checkInterval)
            reject(new Error("Routing machine failed to load"))
          }, 5000)
          return
        }

        const script = document.createElement("script")
        script.src = "https://unpkg.com/leaflet-routing-machine/dist/leaflet-routing-machine.js"
        script.onload = () => {
          resolve((window as any).L)
        }
        script.onerror = () => {
          reject(new Error("Failed to load routing machine"))
        }
        document.head.appendChild(script)
      })
    }

    // Initialize map
    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5) // India center

      // Add tile layer
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map)

      mapInstanceRef.current = map
    }

    const map = mapInstanceRef.current

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current = []

    // Clear existing routing control
    if (routingControlRef.current) {
      map.removeControl(routingControlRef.current)
      routingControlRef.current = null
    }

    const bounds = L.latLngBounds([])

    // Add interactive routing if start and end locations are provided
    if (startLocation && endLocation) {
      loadRoutingMachine()
        .then((LWithRouting: any) => {
          // Create waypoints array
          const waypoints: L.LatLng[] = [
            L.latLng(startLocation.lat, startLocation.lng),
          ]

          // Add charging stations as waypoints (limit to 25 waypoints for performance)
          const stationsToAdd = chargingStations.slice(0, 25)
          stationsToAdd.forEach((station) => {
            waypoints.push(L.latLng(station.latitude, station.longitude))
          })

          waypoints.push(L.latLng(endLocation.lat, endLocation.lng))

          // Initialize routing control with OSRM routing service (free and open source)
          // Using a public OSRM server - you can replace this with your own OSRM instance
          routingControlRef.current = LWithRouting.Routing.control({
          waypoints: waypoints,
          router: LWithRouting.Routing.osrmv1({
            serviceUrl: "https://router.project-osrm.org/route/v1",
            profile: "driving",
          }),
          routeWhileDragging: true,
          showAlternatives: false,
          lineOptions: {
            styles: [
              {
                color: "#10b981",
                weight: 5,
                opacity: 0.8,
              },
            ],
            extendToWaypoints: true,
            missingRouteTolerance: 10,
          },
          altLineOptions: {
            styles: [
              {
                color: "#6366f1",
                weight: 4,
                opacity: 0.6,
              },
            ],
          },
          createMarker: function (i: number, waypoint: any, n: number) {
            // Custom markers
            if (i === 0) {
              // Start marker
              return L.marker(waypoint.latLng, {
                icon: L.divIcon({
                  html: `
                    <div class="flex items-center justify-center w-10 h-10 bg-green-500 rounded-full border-3 border-white shadow-lg">
                      <span class="text-white font-bold text-sm">S</span>
                    </div>
                  `,
                  iconSize: [40, 40],
                  className: "custom-marker",
                }),
              }).bindPopup(`<div class="p-2"><strong>Start</strong><br/>${startLocation.name}</div>`)
            } else if (i === n - 1) {
              // End marker
              return L.marker(waypoint.latLng, {
                icon: L.divIcon({
                  html: `
                    <div class="flex items-center justify-center w-10 h-10 bg-red-500 rounded-full border-3 border-white shadow-lg">
                      <span class="text-white font-bold text-sm">E</span>
                    </div>
                  `,
                  iconSize: [40, 40],
                  className: "custom-marker",
                }),
              }).bindPopup(`<div class="p-2"><strong>Destination</strong><br/>${endLocation.name}</div>`)
            } else {
              // Charging station markers
              const station = chargingStations[i - 1]
              if (station) {
                return L.marker(waypoint.latLng, {
                  icon: L.divIcon({
                    html: `
                      <div class="flex items-center justify-center w-10 h-10 bg-blue-500 rounded-full border-3 border-white shadow-lg">
                        <span class="text-white font-bold text-lg">⚡</span>
                      </div>
                    `,
                    iconSize: [40, 40],
                    className: "custom-marker",
                  }),
                }).bindPopup(`
                  <div class="p-3 max-w-xs">
                    <h3 class="font-semibold text-sm mb-2">${station.name}</h3>
                    <p class="text-xs text-gray-600 mb-2">${station.location?.address || "Address not available"}</p>
                    <div class="space-y-1 text-xs">
                      <p><strong>Type:</strong> ${station.chargerType}</p>
                      <p><strong>Power:</strong> ${station.power} kW</p>
                      <p><strong>Available:</strong> ${station.availability}/${station.totalChargers}</p>
                      <p><strong>Price:</strong> ₹${station.pricePerUnit}/unit</p>
                      <p><strong>Rating:</strong> ${station.rating} ⭐ (${station.reviews} reviews)</p>
                    </div>
                  </div>
                `)
              }
            }
            // Default marker
            return L.marker(waypoint.latLng)
          },
        }).addTo(map)

        // Handle route found event - fit bounds to route
        routingControlRef.current.on("routesfound", function (e: any) {
          const routes = e.routes
          if (routes && routes.length > 0) {
            const route = routes[0]
            console.log(`Route found: ${(route.summary.totalDistance / 1000).toFixed(1)} km, ${Math.round(route.summary.totalTime / 60)} min`)
            
            // Fit bounds to show the entire route
            const routeBounds = L.latLngBounds([])
            waypoints.forEach((wp) => routeBounds.extend(wp))
            map.fitBounds(routeBounds, { padding: [50, 50] })
          }
        })

          // Handle routing errors
          routingControlRef.current.on("routingerror", function (e: any) {
            console.error("Routing error:", e.error)
          })
        })
        .catch((error) => {
          console.error("Failed to load routing machine:", error)
          // Fallback: Add markers and simple polyline if routing fails
          addFallbackMarkersAndRoute(map, startLocation, endLocation, chargingStations, markersRef, bounds)
        })
    } else {
      // No routing - just show markers
      addFallbackMarkersAndRoute(map, startLocation, endLocation, chargingStations, markersRef, bounds)
    }

    // Fit map to bounds if not using routing
    if (!routingControlRef.current && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [startLocation, endLocation, chargingStations])

  return (
    <div
      ref={mapRef}
      className={`w-full h-full min-h-[400px] rounded-lg ${className}`}
      style={{ background: "#f3f4f6" }}
    />
  )
}
