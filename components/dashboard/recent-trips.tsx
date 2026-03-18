"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, CheckCircle, AlertTriangle } from "lucide-react"
import Link from "next/link"

interface Trip {
  _id: string
  startLocation: { name: string }
  endLocation: { name: string }
  distance: number
  estimatedDuration: number
  canCompleteTrip: boolean
  createdAt: string
}

interface RecentTripsProps {
  trips: Trip[]
}

export function RecentTrips({ trips }: RecentTripsProps) {
  if (trips.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Trips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No trips planned yet</p>
            <p className="text-sm text-muted-foreground">Start planning your first EV trip!</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Trips</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {trips.map((trip) => (
            <div key={trip._id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {trip.canCompleteTrip ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  )}
                  <span className="font-medium text-sm">
                    {trip.startLocation.name.split(",")[0]} → {trip.endLocation.name.split(",")[0]}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {trip.distance} km
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {trip.estimatedDuration} min
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <Badge variant={trip.canCompleteTrip ? "default" : "secondary"}>
                    {trip.canCompleteTrip ? "Feasible" : "Needs Charging"}
                  </Badge>
                  <Link href={`/trips/${trip._id}`} className="text-sm underline">View</Link>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{new Date(trip.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
