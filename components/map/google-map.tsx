"use client"

import { useEffect, useRef, useState } from "react"
import { loadGoogleMaps, type Location, type ChargingStation, type google } from "@/lib/google-maps"
import { AlertCircle } from "lucide-react"

interface GoogleMapProps {
  startLocation?: Location
  endLocation?: Location
  chargingStations?: ChargingStation[]
  className?: string
}

export function GoogleMap({ startLocation, endLocation, chargingStations = [], className }: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const initializeMap = async () => {
      try {
        const googleMaps = await loadGoogleMaps()

        if (!isMounted || !mapRef.current) return

        // Clear existing map if it exists
        if (mapInstanceRef.current) {
          return
        }

        // Calculate center point
        let center = { lat: 20.5937, lng: 78.9629 } // India center
        if (startLocation && endLocation) {
          center = {
            lat: (startLocation.lat + endLocation.lat) / 2,
            lng: (startLocation.lng + endLocation.lng) / 2,
          }
        } else if (startLocation) {
          center = { lat: startLocation.lat, lng: startLocation.lng }
        }

        // Initialize map
        const map = new googleMaps.maps.Map(mapRef.current, {
          zoom: 8,
          center: center,
          mapTypeId: googleMaps.maps.MapTypeId.ROADMAP,
          styles: [
            {
              featureType: "all",
              elementType: "geometry.fill",
              stylers: [{ color: "#1f2937" }],
            },
            {
              featureType: "water",
              elementType: "geometry",
              stylers: [{ color: "#374151" }],
            },
            {
              featureType: "road",
              elementType: "geometry",
              stylers: [{ color: "#4b5563" }],
            },
          ],
        })

        mapInstanceRef.current = map
        setIsLoaded(true)

        // Add markers and route
        updateMapContent(googleMaps, map)
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to load Google Maps"
        console.error("[v0] Maps error:", errorMessage)
        setError(errorMessage)
      }
    }

    initializeMap()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (isLoaded && mapInstanceRef.current) {
      loadGoogleMaps().then((googleMaps) => {
        updateMapContent(googleMaps, mapInstanceRef.current!)
      })
    }
  }, [startLocation, endLocation, chargingStations, isLoaded])

  const updateMapContent = async (googleMaps: typeof window.google, map: googleMaps.maps.Map) => {
    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null))
    markersRef.current = []

    // Clear existing directions
    if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(null)
    }

    const bounds = new googleMaps.maps.LatLngBounds()

    // Add start location marker (green)
    if (startLocation) {
      const startMarker = new googleMaps.maps.Marker({
        position: { lat: startLocation.lat, lng: startLocation.lng },
        map: map,
        title: `Start: ${startLocation.name}`,
        icon: {
          url:
            "data:image/svg+xml;charset=UTF-8," +
            encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="#10b981" stroke="#ffffff" strokeWidth="2"/>
              <text x="16" y="20" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">S</text>
            </svg>
          `),
          scaledSize: new googleMaps.maps.Size(32, 32),
        },
      })
      markersRef.current.push(startMarker)
      bounds.extend({ lat: startLocation.lat, lng: startLocation.lng })

      // Add info window
      const startInfoWindow = new googleMaps.maps.InfoWindow({
        content: `<div class="p-2"><strong>Start Location</strong><br/>${startLocation.name}</div>`,
      })
      startMarker.addListener("click", () => {
        startInfoWindow.open(map, startMarker)
      })
    }

    // Add end location marker (red)
    if (endLocation) {
      const endMarker = new googleMaps.maps.Marker({
        position: { lat: endLocation.lat, lng: endLocation.lng },
        map: map,
        title: `Destination: ${endLocation.name}`,
        icon: {
          url:
            "data:image/svg+xml;charset=UTF-8," +
            encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="#ef4444" stroke="#ffffff" strokeWidth="2"/>
              <text x="16" y="20" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">E</text>
            </svg>
          `),
          scaledSize: new googleMaps.maps.Size(32, 32),
        },
      })
      markersRef.current.push(endMarker)
      bounds.extend({ lat: endLocation.lat, lng: endLocation.lng })

      // Add info window
      const endInfoWindow = new googleMaps.maps.InfoWindow({
        content: `<div class="p-2"><strong>Destination</strong><br/>${endLocation.name}</div>`,
      })
      endMarker.addListener("click", () => {
        endInfoWindow.open(map, endMarker)
      })
    }

    // Add charging station markers (blue)
    chargingStations.forEach((station) => {
      const stationMarker = new googleMaps.maps.Marker({
        position: { lat: station.lat, lng: station.lng },
        map: map,
        title: station.name,
        icon: {
          url:
            "data:image/svg+xml;charset=UTF-8," +
            encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="#3b82f6" stroke="#ffffff" strokeWidth="2"/>
              <text x="16" y="20" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">⚡</text>
            </svg>
          `),
          scaledSize: new googleMaps.maps.Size(32, 32),
        },
      })
      markersRef.current.push(stationMarker)
      bounds.extend({ lat: station.lat, lng: station.lng })

      // Add info window
      const stationInfoWindow = new googleMaps.maps.InfoWindow({
        content: `
          <div class="p-3 max-w-xs">
            <h3 class="font-semibold text-lg mb-2">${station.name}</h3>
            <p class="text-sm text-gray-600 mb-2">${station.address}</p>
            <div class="space-y-1">
              <p class="text-sm"><strong>Capacity:</strong> ${station.capacity} kW</p>
              <p class="text-sm"><strong>Connectors:</strong> ${station.connectorTypes.join(", ")}</p>
              <p class="text-sm"><strong>Amenities:</strong> ${station.amenities.join(", ")}</p>
              ${station.distance ? `<p class="text-sm"><strong>Distance:</strong> ${station.distance.toFixed(1)} km</p>` : ""}
            </div>
          </div>
        `,
      })
      stationMarker.addListener("click", () => {
        stationInfoWindow.open(map, stationMarker)
      })
    })

    // Draw route if both start and end locations exist
    if (startLocation && endLocation) {
      const directionsService = new googleMaps.maps.DirectionsService()
      const directionsRenderer = new googleMaps.maps.DirectionsRenderer({
        suppressMarkers: true, // We're using custom markers
        polylineOptions: {
          strokeColor: "#10b981",
          strokeWeight: 4,
          strokeOpacity: 0.8,
        },
      })

      directionsRenderer.setMap(map)
      directionsRendererRef.current = directionsRenderer

      // Add waypoints for charging stations
      const waypoints = chargingStations.map((station) => ({
        location: { lat: station.lat, lng: station.lng },
        stopover: true,
      }))

      directionsService.route(
        {
          origin: { lat: startLocation.lat, lng: startLocation.lng },
          destination: { lat: endLocation.lat, lng: endLocation.lng },
          waypoints: waypoints.slice(0, 8), // Google Maps allows max 8 waypoints
          travelMode: googleMaps.maps.TravelMode.DRIVING,
          region: "IN",
        },
        (result, status) => {
          if (status === "OK" && result) {
            directionsRenderer.setDirections(result)
          }
        },
      )
    } else if (markersRef.current.length > 0) {
      // Fit bounds to show all markers
      map.fitBounds(bounds)
    }
  }

  if (error) {
    return (
      <div
        className={`w-full h-full min-h-[400px] rounded-lg bg-red-900/20 border border-red-500 flex items-center justify-center ${className}`}
      >
        <div className="text-center p-6">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-400 mb-2">Maps Not Available</h3>
          <p className="text-red-300 text-sm">
            Google Maps API key is not configured. Please add{" "}
            <code className="bg-red-900/50 px-2 py-1 rounded">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to your environment
            variables.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={mapRef}
      className={`w-full h-full min-h-[400px] rounded-lg ${className}`}
      style={{ background: "#1f2937" }}
    />
  )
}
