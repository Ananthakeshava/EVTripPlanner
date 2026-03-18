"use client"

import { useState, useEffect } from "react"
import { LeafletMap } from "./leaflet-map"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, MapPin, Zap, Clock } from "lucide-react"
import React from "react"

interface MapViewProps {
  tripData: any
  onBack: () => void
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180
  const R = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

function isNearRoute(start: { lat: number; lng: number }, end: { lat: number; lng: number }, p: { lat: number; lng: number }, maxKm = 80) {
  const minLat = Math.min(start.lat, end.lat) - 2
  const maxLat = Math.max(start.lat, end.lat) + 2
  const minLng = Math.min(start.lng, end.lng) - 2
  const maxLng = Math.max(start.lng, end.lng) + 2
  if (p.lat < minLat || p.lat > maxLat || p.lng < minLng || p.lng > maxLng) return false
  let minD = Infinity
  const samples = 25
  for (let i = 0; i <= samples; i++) {
    const t = i / samples
    const s = { lat: start.lat + (end.lat - start.lat) * t, lng: start.lng + (end.lng - start.lng) * t }
    const d = haversineKm(s, p)
    if (d < minD) minD = d
    if (minD <= maxKm) return true
  }
  return minD <= maxKm
}

export function MapView({ tripData, onBack }: MapViewProps) {
  const [isClient, setIsClient] = useState(false)
  const [nearbyStations, setNearbyStations] = useState<any[]>([])

  useEffect(() => {
    setIsClient(true)
  }, [])

  const { tripPlan } = tripData

  const startLocation = tripData.startLocation
    ? {
        lat: tripData.startLocation.latitude || tripData.startLocation.lat,
        lng: tripData.startLocation.longitude || tripData.startLocation.lng,
        name: tripData.startLocation.name || "Start Location",
      }
    : { lat: 28.6139, lng: 77.209, name: "Start" }

  const endLocation = tripData.endLocation
    ? {
        lat: tripData.endLocation.latitude || tripData.endLocation.lat,
        lng: tripData.endLocation.longitude || tripData.endLocation.lng,
        name: tripData.endLocation.name || "End Location",
      }
    : { lat: 19.076, lng: 72.8777, name: "End" }

  // Load all DB stations near route (hook always called in same order)
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/charging-stations")
        const data = await res.json()
        const near = (data.stations || [])
          .map((s: any) => ({
            id: s._id || s.id,
            name: s.name,
            latitude: Number(s.location?.latitude),
            longitude: Number(s.location?.longitude),
            chargerType: s.chargerType || "DC Fast",
            power: s.power || 100,
            availability: s.availability || 0,
            totalChargers: s.totalChargers || 1,
            pricePerUnit: s.pricePerUnit || 10,
            amenities: s.amenities || [],
            rating: s.rating || 4,
            reviews: s.reviews || 0,
            location: s.location,
          }))
          .filter((s: any) => !Number.isNaN(s.latitude) && !Number.isNaN(s.longitude))
          .filter((s: any) => isNearRoute(startLocation, endLocation, { lat: s.latitude, lng: s.longitude }, 60))
        setNearbyStations(near)
      } catch (e) {
        setNearbyStations([])
      }
    }
    load()
  }, [startLocation.lat, startLocation.lng, endLocation.lat, endLocation.lng])

  const recommendedStations = (tripPlan.chargingStops || []).map((station: any) => ({
    id: station._id || station.id,
    name: station.name,
    latitude: station.latitude || station.lat,
    longitude: station.longitude || station.lng,
    chargerType: station.chargerType || "DC Fast",
    power: station.power || station.capacity || 100,
    availability: station.availability || 0,
    totalChargers: station.totalChargers || 1,
    pricePerUnit: station.pricePerUnit || 10,
    amenities: station.amenities || [],
    rating: station.rating || 4.0,
    reviews: station.reviews || 0,
    location: {
      address: station.address || station.location?.address || "Address not available",
      city: station.city || station.location?.city || "India",
    },
  }))

  // Merge recommended + nearby (unique by id)
  const mergedStationsMap = new Map<string, any>()
  recommendedStations.forEach((s: any) => mergedStationsMap.set(String(s.id), s))
  nearbyStations.forEach((s: any) => mergedStationsMap.set(String(s.id), s))
  const chargingStations = Array.from(mergedStationsMap.values())

  if (!isClient) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Results
          </Button>
          <h2 className="text-2xl font-bold">Trip Route Map</h2>
        </div>
        <Card>
          <CardContent className="flex items-center justify-center h-96">
            <div className="text-center space-y-2">
              <MapPin className="h-12 w-12 mx-auto text-muted-foreground animate-pulse" />
              <p className="text-muted-foreground">Loading map...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Results
        </Button>
        <h2 className="text-2xl font-bold">Trip Route Map</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LeafletMap
            startLocation={startLocation}
            endLocation={endLocation}
            chargingStations={chargingStations}
            className="w-full"
          />
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Trip Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Distance</span>
                  <span className="font-medium">{tripPlan.totalDistance} km</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Duration</span>
                  <span className="font-medium">{tripPlan.estimatedDuration} min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Charge Needed</span>
                  <span className="font-medium">{tripPlan.requiredCharge}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Remaining</span>
                  <span className="font-medium text-green-600">{tripPlan.remainingCharge}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {tripPlan.chargingStops && tripPlan.chargingStops.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Charging Stops ({tripPlan.chargingStops.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tripPlan.chargingStops.map((station: any, index: number) => (
                    <div key={station.id || index} className="p-3 border rounded-lg space-y-2">
                      <div className="flex items-start justify-between">
                        <h4 className="font-medium text-sm">{station.name}</h4>
                        <Badge variant="secondary" className="text-xs">
                          {station.power}kW
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{station.location?.city}</p>
                      <div className="flex gap-1 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          {station.chargerType}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          ₹{station.pricePerUnit}/unit
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Map Legend
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow"></div>
                <span className="text-sm">Start Location</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow"></div>
                <span className="text-sm">Destination</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow"></div>
                <span className="text-sm">Charging Station</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-1 bg-green-500 opacity-70" style={{ borderStyle: "dashed" }}></div>
                <span className="text-sm">Route</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
