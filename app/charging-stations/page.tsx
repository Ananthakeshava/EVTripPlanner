"use client"
import React, { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MapPin, Zap } from "lucide-react"
import { LeafletMap } from "@/components/map/leaflet-map"
import Link from "next/link"
import { ChargingStationsDisplay } from "@/components/trip/charging-stations-display"

export default function ChargingStationsPage() {
  const [stations, setStations] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/admin/charging-stations")
      .then((r) => r.json())
      .then((d) => setStations(d.stations || []))
      .finally(() => setLoading(false))
  }, [])

  const filtered = stations.filter((s) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      s.name?.toLowerCase().includes(q) ||
      s.location?.city?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="container py-10 mx-auto">
      <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold mb-1">Charging Stations Network</h1>
          <p className="text-muted-foreground text-sm mb-2">Search and view stations on the map</p>
        </div>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by city or name"
          className="md:w-72 w-full"
        />
      </div>
      {/* Map */}
      <div className="rounded-2xl overflow-hidden shadow-sm">
        <LeafletMap
          startLocation={filtered.length > 0 ? {
            lat: Number(filtered[0].location?.latitude) || 22,
            lng: Number(filtered[0].location?.longitude) || 78,
            name: filtered[0].location?.city || "India",
          } : { lat: 22, lng: 78, name: "India" }}
          endLocation={null}
          chargingStations={filtered.map((s) => ({
            id: s._id || s.id,
            name: s.name,
            latitude: Number(s.location?.latitude),
            longitude: Number(s.location?.longitude),
            rating: s.rating,
            location: s.location,
          }))}
          style={{ height: 480, width: "100%" }}
          className="w-full min-h-[420px] h-[420px]"
        />
      </div>
      {!loading && filtered.length === 0 && (
        <div className="text-center text-muted-foreground mt-6">No stations match your search.</div>
      )}

      {/* Detailed list */}
      {filtered.length > 0 && (
        <div className="mt-8">
          <ChargingStationsDisplay
            title="All Charging Stations"
            stations={filtered.map((s) => ({
              _id: (s._id || s.id)?.toString?.() || s._id || s.id,
              name: s.name,
              location: {
                latitude: Number(s.location?.latitude),
                longitude: Number(s.location?.longitude),
                city: s.location?.city,
                address: s.location?.address,
              },
              chargerType: s.chargerType || "DC Fast",
              power: s.power ?? 0,
              availability: s.availability ?? 0,
              totalChargers: s.totalChargers ?? 0,
              pricePerUnit: s.pricePerUnit ?? 0,
              operatingHours: s.operatingHours || { open: "—", close: "—" },
              amenities: Array.isArray(s.amenities) ? s.amenities : [],
              rating: s.rating ?? 0,
              reviews: s.reviews ?? 0,
            }))}
          />
        </div>
      )}
    </div>
  )
}


// export default function ChargingStationsPage() {
//   return (
//     <div style={{ padding: "2rem" }}>
//       <h1>Charging Stations</h1>
//       <p>This feature has been removed.</p>
//     </div>
//   )
// }