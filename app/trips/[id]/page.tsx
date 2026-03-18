"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { LeafletMap } from "@/components/map/leaflet-map"

export default function TripDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [data, setData] = useState<any | null>(null)
  const [user, setUser] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const authRes = await fetch("/api/auth/me")
        if (!authRes.ok) {
          router.push("/login")
          return
        }
        const auth = await authRes.json()
        setUser(auth.user)
        const res = await fetch(`/api/trips/${params?.id}`)
        const json = await res.json()
        setData(json)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [params?.id, router])

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2"><Loader2 className="h-6 w-6 animate-spin"/> Loading...</div>
      </div>
    )
  }

  if (!data) return null

  // Guard against missing locations
  const hasStart = !!data?.startLocation
  const hasEnd = !!data?.endLocation
  if (!hasStart || !hasEnd) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar user={user} />
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">Trip Details</h1>
            <Card>
              <CardHeader><CardTitle>Trip data incomplete</CardTitle></CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                This trip is missing start or end location data. Please re-plan the trip.
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  const startLocation = {
    lat: Number(data.startLocation?.latitude ?? data.startLocation?.lat ?? 0),
    lng: Number(data.startLocation?.longitude ?? data.startLocation?.lng ?? 0),
    name: data.startLocation?.name || "Start",
  }
  const endLocation = {
    lat: Number(data.endLocation?.latitude ?? data.endLocation?.lat ?? 0),
    lng: Number(data.endLocation?.longitude ?? data.endLocation?.lng ?? 0),
    name: data.endLocation?.name || "End",
  }
  const chargingStations = (data?.tripPlan?.chargingStops || []).map((s: any) => ({
    id: s._id || s.id,
    name: s.name,
    latitude: s.latitude,
    longitude: s.longitude,
    chargerType: s.chargerType,
    power: s.power,
    availability: s.availability,
    totalChargers: s.totalChargers,
    pricePerUnit: s.pricePerUnit,
    amenities: s.amenities || [],
    rating: s.rating || 0,
    reviews: s.reviews || 0,
    location: s.location,
  }))

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Trip Details</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <LeafletMap startLocation={startLocation} endLocation={endLocation} chargingStations={chargingStations} />
            </div>
            <div className="space-y-4">
              <Card>
                <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between"><span>Distance</span><span>{data.tripPlan.totalDistance} km</span></div>
                  <div className="flex justify-between"><span>Duration</span><span>{data.tripPlan.estimatedDuration} min</span></div>
                  <div className="flex justify-between"><span>Required Charge</span><span>{data.tripPlan.requiredCharge}%</span></div>
                </CardContent>
              </Card>
              {data.agents && (
                <Card>
                  <CardHeader><CardTitle>Agents</CardTitle></CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <div><span className="font-semibold">EV: </span>{data.agents.ev}</div>
                    <div><span className="font-semibold">Grid: </span>{data.agents.grid}</div>
                    <div><span className="font-semibold">Optimization: </span>{data.agents.optimization}</div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
