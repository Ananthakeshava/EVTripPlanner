"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, AlertTriangle, MapPin, Clock, Battery, Zap } from "lucide-react"
// import { ChargingStationsDisplay } from "./charging-stations-display"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import React from "react"
import { useToast } from "@/components/ui/use-toast"

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180
  const R = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

function isNearRoute(
  start: { lat: number; lng: number },
  end: { lat: number; lng: number },
  point: { lat: number; lng: number },
  maxDistanceKm = 80,
) {
  // Broad bounding box filter first
  const minLat = Math.min(start.lat, end.lat) - 2
  const maxLat = Math.max(start.lat, end.lat) + 2
  const minLng = Math.min(start.lng, end.lng) - 2
  const maxLng = Math.max(start.lng, end.lng) + 2
  if (point.lat < minLat || point.lat > maxLat || point.lng < minLng || point.lng > maxLng) return false

  // Sample 25 points along the straight route and check nearest distance
  let minD = Infinity
  const samples = 25
  for (let i = 0; i <= samples; i++) {
    const t = i / samples
    const s = { lat: start.lat + (end.lat - start.lat) * t, lng: start.lng + (end.lng - start.lng) * t }
    const d = haversineKm(s, point)
    if (d < minD) minD = d
    if (minD <= maxDistanceKm) return true
  }
  return minD <= maxDistanceKm
}

interface TripResultsProps {
  tripData: any
  onViewMap: () => void
  onPlanAnother: () => void
}

export function TripResults({ tripData, onViewMap, onPlanAnother }: TripResultsProps) {
  const { tripPlan } = tripData
  const [allRouteStations, setAllRouteStations] = useState<any[]>([])
  const { toast } = useToast()

  // Compute route bounds
  const start = {
    lat: tripData.startLocation.latitude || tripData.startLocation.lat,
    lng: tripData.startLocation.longitude || tripData.startLocation.lng,
  }
  const end = {
    lat: tripData.endLocation.latitude || tripData.endLocation.lat,
    lng: tripData.endLocation.longitude || tripData.endLocation.lng,
  }

  // Notify user if trip is not feasible or no stations available
  useEffect(() => {
    const noStops = !tripPlan.chargingStops || tripPlan.chargingStops.length === 0
    if (!tripPlan.canCompleteTrip) {
      toast({
        title: "Charging Required",
        description: "Your current charge is not enough. No feasible plan without charging.",
        variant: "destructive",
      })
    } else if (noStops) {
      toast({
        title: "No Stations Along Route",
        description: "We couldn't find charging stations within the set range. Try widening the range or a different route.",
      })
    }
  }, [tripPlan.canCompleteTrip, tripPlan.chargingStops, toast])

  // Fetch all stations and filter near route
  React.useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/charging-stations")
        const data = await res.json()
        const near = (data.stations || [])
          .map((s: any) => ({
            ...s,
            lat: Number(s.location?.latitude),
            lng: Number(s.location?.longitude),
          }))
          .filter((s: any) => !Number.isNaN(s.lat) && !Number.isNaN(s.lng))
          .filter((s: any) => isNearRoute(start, end, { lat: s.lat, lng: s.lng }, 80))
          .slice(0, 12)
        setAllRouteStations(near)
      } catch (e) {
        setAllRouteStations([])
      }
    }
    load()
  }, [start.lat, start.lng, end.lat, end.lng])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {tripPlan.canCompleteTrip ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
            )}
            Trip Plan Results
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-lg bg-muted">
            <p className="text-sm font-medium">{tripPlan.message}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <MapPin className="h-8 w-8 mx-auto text-blue-500 mb-2" />
              <p className="text-2xl font-bold">{tripPlan.totalDistance}</p>
              <p className="text-sm text-muted-foreground">km</p>
            </div>
            <div className="text-center">
              <Clock className="h-8 w-8 mx-auto text-orange-500 mb-2" />
              <p className="text-2xl font-bold">{tripPlan.estimatedDuration}</p>
              <p className="text-sm text-muted-foreground">minutes</p>
            </div>
            <div className="text-center">
              <Battery className="h-8 w-8 mx-auto text-red-500 mb-2" />
              <p className="text-2xl font-bold">{tripPlan.requiredCharge}%</p>
              <p className="text-sm text-muted-foreground">needed</p>
            </div>
            <div className="text-center">
              <Zap className="h-8 w-8 mx-auto text-green-500 mb-2" />
              <p className="text-2xl font-bold">{tripPlan.remainingCharge}%</p>
              <p className="text-sm text-muted-foreground">remaining</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {tripPlan.segments && tripPlan.segments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Battery className="h-5 w-5" />
              Trip Segments & Charge Levels
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.isArray(tripPlan.segments) &&
  tripPlan.segments.map((segment: any, index: number) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">Segment {index + 1}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {segment.from.name} → {segment.to.name}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Distance</p>
                          <p className="font-semibold">{segment.distance} km</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Charge at Start</p>
                          <p className="font-semibold text-blue-600">{segment.chargeAtStart}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Charge at End</p>
                          <p className="font-semibold text-orange-600">{segment.chargeAtEnd}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Charge Used</p>
                          <p className="font-semibold text-red-600">{segment.chargeUsed}%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  {segment.chargingStation && (
                    <div className="mt-3 p-3 bg-muted rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Zap className="h-4 w-4 text-green-500" />
                          <span className="font-semibold">Charging Stop: {segment.chargingStation.name}</span>
                        </div>
                        {segment.chargingTime && (
                          <Badge variant="secondary">
                            <Clock className="h-3 w-3 mr-1" />
                            {segment.chargingTime} min
                          </Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Charge before: </span>
                          <span className="font-medium">{segment.chargeAtEnd}%</span>
                        </div>
                        {segment.chargeAfterCharging && (
                          <div>
                            <span className="text-muted-foreground">Charge after: </span>
                            <span className="font-medium text-green-600">{segment.chargeAfterCharging}%</span>
                          </div>
                        )}
                        <div>
                          <span className="text-muted-foreground">Charger: </span>
                          <span className="font-medium">{segment.chargingStation.chargerType} ({segment.chargingStation.power}kW)</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {tripPlan.chargingStops && tripPlan.chargingStops.length > 0 && (
        <ChargingStationsDisplay stations={tripPlan.chargingStops} title="Recommended Charging Stations" />
      )}

      {allRouteStations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              All Stations Near Route
              <Badge variant="secondary" className="ml-2">{allRouteStations.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {allRouteStations.map((s) => (
                <div key={s._id || s.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-sm">{s.name}</div>
                    <Badge variant="outline" className="text-xs">{s.power}kW</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">{s.location?.city}</div>
                  <div className="text-[11px] mt-1">Avail: {s.availability}/{s.totalChargers} • {s.chargerType}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {tripData.agents && (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Zap className="h-5 w-5" />
        Agent Workflow Status
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">

        <div className="p-3 border rounded-lg">
          <div className="font-semibold mb-1">EV Agent</div>
          <div className="text-muted-foreground">{tripData.agents.ev}</div>
        </div>

        <div className="p-3 border rounded-lg">
          <div className="font-semibold mb-1">Optimization Agent</div>
          <div className="text-muted-foreground">{tripData.agents.optimization}</div>
        </div>

      </div>
    </CardContent>
  </Card>
)}

      <div className="flex gap-4">
        <Button onClick={onViewMap} className="flex-1">
          <MapPin className="h-4 w-4 mr-2" />
          View on Map
        </Button>
        <Button variant="outline" onClick={onPlanAnother} className="flex-1 bg-transparent">
          Plan Another Trip
        </Button>
      </div>
    </div>
  )
}


// "use client"

// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Button } from "@/components/ui/button"
// import { CheckCircle, AlertTriangle, MapPin, Clock, Battery, Zap } from "lucide-react"
// import { Badge } from "@/components/ui/badge"

// interface TripResultsProps {
//   tripData: any
//   onViewMap: () => void
//   onPlanAnother: () => void
// }

// export function TripResults({ tripData, onViewMap, onPlanAnother }: TripResultsProps) {
//   const { tripPlan, agents } = tripData

//   return (
//     <div className="space-y-6">

//       {/* Trip Summary */}
//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2">
//             {tripPlan.canCompleteTrip ? (
//               <CheckCircle className="h-5 w-5 text-green-500" />
//             ) : (
//               <AlertTriangle className="h-5 w-5 text-yellow-500" />
//             )}
//             Trip Plan Results
//           </CardTitle>
//         </CardHeader>

//         <CardContent className="space-y-4">
//           <div className="p-4 rounded-lg bg-muted">
//             <p className="text-sm font-medium">{tripPlan.message}</p>
//           </div>

//           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//             <div className="text-center">
//               <MapPin className="h-8 w-8 mx-auto text-blue-500 mb-2" />
//               <p className="text-2xl font-bold">{tripPlan.totalDistance}</p>
//               <p className="text-sm text-muted-foreground">km</p>
//             </div>

//             <div className="text-center">
//               <Clock className="h-8 w-8 mx-auto text-orange-500 mb-2" />
//               <p className="text-2xl font-bold">{tripPlan.estimatedDuration}</p>
//               <p className="text-sm text-muted-foreground">minutes</p>
//             </div>

//             <div className="text-center">
//               <Battery className="h-8 w-8 mx-auto text-red-500 mb-2" />
//               <p className="text-2xl font-bold">{tripPlan.requiredCharge}%</p>
//               <p className="text-sm text-muted-foreground">required</p>
//             </div>

//             <div className="text-center">
//               <Battery className="h-8 w-8 mx-auto text-green-500 mb-2" />
//               <p className="text-2xl font-bold">{tripPlan.remainingCharge}%</p>
//               <p className="text-sm text-muted-foreground">remaining</p>
//             </div>
//           </div>
//         </CardContent>
//       </Card>

//       {/* Optimization + EV Status Only */}
//       {agents && (
//         <Card>
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2">
//               <Zap className="h-5 w-5" />
//               Agent Workflow Status
//             </CardTitle>
//           </CardHeader>

//           <CardContent>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">

//               <div className="p-3 border rounded-lg">
//                 <div className="font-semibold mb-1">EV Agent</div>
//                 <div className="text-muted-foreground">{agents.ev}</div>
//               </div>

//               <div className="p-3 border rounded-lg">
//                 <div className="font-semibold mb-1">Optimization Agent</div>
//                 <div className="text-muted-foreground">{agents.optimization}</div>
//               </div>

//             </div>
//           </CardContent>
//         </Card>
//       )}

//       {/* Action Buttons */}
//       <div className="flex gap-4">
//         <Button onClick={onViewMap} className="flex-1">
//           <MapPin className="h-4 w-4 mr-2" />
//           View on Map
//         </Button>

//         <Button
//           variant="outline"
//           onClick={onPlanAnother}
//           className="flex-1 bg-transparent"
//         >
//           Plan Another Trip
//         </Button>
//       </div>

//     </div>
//   )
// }
