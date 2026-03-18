"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/layout/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Navigation, Zap, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { LeafletMap } from "@/components/map/leaflet-map"
import { RecentTrips } from "@/components/dashboard/recent-trips"

interface DashboardData {
  user: { name: string; email: string }
  recentTrips: any[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const response = await fetch("/api/dashboard")
        if (!response.ok) {
          if (response.status === 401) {
            router.push("/login")
            return
          }
          throw new Error("Failed to fetch dashboard data")
        }
        const dashboardData = await response.json()
        setData({ user: dashboardData.user, recentTrips: dashboardData.recentTrips || [] })
      } catch (error) {
        router.push("/login")
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={data.user} />
      <main className="container mx-auto px-4 py-10">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center">
            <h1 className="text-3xl font-bold">Welcome, {data.user.name.split(" ")[0]}</h1>
            <p className="text-muted-foreground">Plan trips and view charging stations in one place.</p>
          </div>

          {/* Agent Workflow */}
          <section>
            <h2 className="text-xl font-bold mb-4">Agent Workflow</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="hover:shadow-lg transition">
                <CardHeader className="pb-2"><CardTitle>EV Agent</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">Requests charging based on battery level.</p>
                  <div className="flex items-center gap-2 text-sm"><span className="w-2 h-2 rounded-full bg-green-500"/> Active</div>
                </CardContent>
              </Card>
              <Card className="hover:shadow-lg transition">
                <CardHeader className="pb-2"><CardTitle>Grid Agent</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">Ensures grid load balance.</p>
                  <div className="flex items-center gap-2 text-sm"><span className="w-2 h-2 rounded-full bg-blue-500"/> Load Verified</div>
                </CardContent>
              </Card>
              <Card className="hover:shadow-lg transition">
                <CardHeader className="pb-2"><CardTitle>Optimization Agent</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">Schedules charging to reduce cost & overload.</p>
                  <div className="flex items-center gap-2 text-sm"><span className="w-2 h-2 rounded-full bg-purple-500"/> Schedules Ready</div>
                </CardContent>
              </Card>
            </div>
            <AgentsStatusWidget />
          </section>

          {/* Charging Stations Map on Dashboard */}
          <StationsMapWidget />

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Navigation className="h-5 w-5 text-blue-500" />
                  Plan a Trip
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Plan your journey and see charging stops on the map.</p>
                <Button asChild className="w-full">
                  <Link href="/trip-planner">
                    <Navigation className="h-4 w-4 mr-2" />
                    Open Trip Planner
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Charging Stations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Browse the network and find stations on a map.</p>
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/charging-stations">
                    <Zap className="h-4 w-4 mr-2" />
                    View Stations
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Trips */}
          <section>
            <RecentTrips trips={data.recentTrips || []} />
          </section>
        </div>
      </main>
    </div>
  )
}

function AgentsStatusWidget() {
  const [status, setStatus] = useState<{ ev: string; grid: string; optimization: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let timer: any
    async function load() {
      try {
        const res = await fetch("/api/dashboard")
        const data = await res.json()
        const latest = (data.recentTrips || [])[0]
        if (!latest) {
          setStatus({ ev: "No recent trips", grid: "N/A", optimization: "N/A" })
          return
        }
        if (latest.agents) {
          setStatus(latest.agents)
        } else {
          const ev = latest.canCompleteTrip ? "Trip feasible with current charge" : "Charging required for last trip"
          const grid = "Grid load normal on recent plan"
          const optimization = latest.distance > 300 ? "Multi-stop schedule applied" : "Single-hop optimization"
          setStatus({ ev, grid, optimization })
        }
      } catch {
        setStatus({ ev: "Status unavailable", grid: "Status unavailable", optimization: "Status unavailable" })
      } finally {
        setLoading(false)
      }
    }
    load()
    timer = setInterval(load, 5000)
    return () => clearInterval(timer)
  }, [])

  if (loading) return null
  if (!status) return null

  // return (
  //   // <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
  //   //   <Card><CardContent className="p-4"><div className="font-semibold mb-1">EV Agent</div><div className="text-muted-foreground">{status.ev}</div></CardContent></Card>
  //   //   <Card><CardContent className="p-4"><div className="font-semibold mb-1">Grid Agent</div><div className="text-muted-foreground">{status.grid}</div></CardContent></Card>
  //   //   <Card><CardContent className="p-4"><div className="font-semibold mb-1">Optimization Agent</div><div className="text-muted-foreground">{status.optimization}</div></CardContent></Card>
  //   // </div>
  // )
}

function StationsMapWidget() {
  const [stations, setStations] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/charging-stations")
        const data = await res.json()
        setStations(data.stations || [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = stations.filter((s) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return s.name?.toLowerCase().includes(q) || s.location?.city?.toLowerCase().includes(q)
  })

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Charging Stations Map</h2>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by city or name"
          className="md:w-72 w-full max-w-xs"
        />
      </div>
      <div className="rounded-2xl overflow-hidden shadow-sm">
        <LeafletMap
          startLocation={filtered.length > 0 ? {
            lat: Number(filtered[0].location?.latitude) || 22,
            lng: Number(filtered[0].location?.longitude) || 78,
            name: filtered[0].location?.city || "India",
          } : { lat: 22, lng: 78, name: "India" }}
          endLocation={undefined}
          chargingStations={filtered.map((s) => ({
            id: s._id || s.id,
            name: s.name,
            latitude: Number(s.location?.latitude),
            longitude: Number(s.location?.longitude),
            chargerType: s.chargerType || "DC Fast",
            power: s.power || 0,
            availability: s.availability || 0,
            totalChargers: s.totalChargers || 0,
            pricePerUnit: s.pricePerUnit || 0,
            amenities: s.amenities || [],
            rating: s.rating || 0,
            reviews: s.reviews || 0,
            location: s.location,
          }))}
          className="w-full"
        />
      </div>
      {!loading && filtered.length === 0 && (
        <div className="text-center text-muted-foreground mt-3">No stations match your search.</div>
      )}
    </section>
  )
}