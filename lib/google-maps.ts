import { Loader } from "@googlemaps/js-api-loader"
import type { google } from "google-maps"

let googleMapsPromise: Promise<typeof google> | null = null

export async function loadGoogleMaps(): Promise<typeof google> {
  if (googleMapsPromise) {
    return googleMapsPromise
  }

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  if (!apiKey) {
    console.warn(
      "[v0] Google Maps API key not configured. Maps will not work. Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your environment variables.",
    )
    throw new Error("Google Maps API key not configured")
  }

  const loader = new Loader({
    apiKey: apiKey,
    version: "weekly",
    libraries: ["places", "geometry"],
  })

  googleMapsPromise = loader.load()
  return googleMapsPromise
}

export interface Location {
  lat: number
  lng: number
  name: string
  address?: string
}

export interface ChargingStation {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  capacity: number
  connectorTypes: string[]
  amenities: string[]
  distance?: number
}

export async function geocodeAddress(address: string): Promise<Location[]> {
  const google = await loadGoogleMaps()
  const geocoder = new google.maps.Geocoder()

  return new Promise((resolve, reject) => {
    geocoder.geocode(
      {
        address: address,
        componentRestrictions: { country: "IN" },
      },
      (results, status) => {
        if (status === "OK" && results) {
          const locations = results.slice(0, 5).map((result) => ({
            lat: result.geometry.location.lat(),
            lng: result.geometry.location.lng(),
            name: result.formatted_address,
            address: result.formatted_address,
          }))
          resolve(locations)
        } else {
          reject(new Error(`Geocoding failed: ${status}`))
        }
      },
    )
  })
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
