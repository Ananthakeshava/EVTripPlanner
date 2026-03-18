"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/layout/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, Plus, Trash2, Edit2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface User {
  id: string
  name: string
  email: string
  role: string
}

interface ChargingStation {
  _id: string
  name: string
  location: {
    latitude: number
    longitude: number
    city: string
    address: string
  }
  chargerType: string
  power: number
  availability: number
  totalChargers: number
  pricePerUnit: number
  operatingHours: {
    open: string
    close: string
  }
  amenities: string[]
  rating: number
  reviews: number
}

export default function AdminChargingStationsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [stations, setStations] = useState<ChargingStation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    city: "",
    address: "",
    latitude: "",
    longitude: "",
    chargerType: "DC Fast",
    power: "",
    availability: "",
    totalChargers: "",
    pricePerUnit: "",
    openTime: "06:00",
    closeTime: "22:00",
    amenities: "",
    rating: "",
    reviews: "",
  })
  const router = useRouter()

  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me")
        if (!response.ok) {
          router.push("/login")
          return
        }
        const userData = await response.json()
        if (userData.user.role !== "admin") {
          router.push("/dashboard")
          return
        }
        setUser(userData.user)
        fetchStations()
      } catch (error) {
        console.error("Auth check failed:", error)
        router.push("/login")
      }
    }

    checkAuth()
  }, [router])

  async function fetchStations() {
    try {
      const response = await fetch("/api/admin/charging-stations")
      const data = await response.json()
      setStations(data.stations || [])
    } catch (error) {
      setError("Failed to fetch charging stations")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const amenitiesArray = formData.amenities
        .split(",")
        .map((a) => a.trim())
        .filter((a) => a)

      const stationData = {
        id: editingId,
        name: formData.name,
        location: {
          latitude: Number.parseFloat(formData.latitude),
          longitude: Number.parseFloat(formData.longitude),
          city: formData.city,
          address: formData.address,
        },
        chargerType: formData.chargerType,
        power: Number.parseInt(formData.power),
        availability: Number.parseInt(formData.availability),
        totalChargers: Number.parseInt(formData.totalChargers),
        pricePerUnit: Number.parseFloat(formData.pricePerUnit),
        operatingHours: {
          open: formData.openTime,
          close: formData.closeTime,
        },
        amenities: amenitiesArray,
        rating: Number.parseFloat(formData.rating),
        reviews: Number.parseInt(formData.reviews),
      }

      const response = await fetch("/api/admin/charging-stations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(stationData),
      })

      if (!response.ok) {
        throw new Error("Failed to save station")
      }

      setFormData({
        name: "",
        city: "",
        address: "",
        latitude: "",
        longitude: "",
        chargerType: "DC Fast",
        power: "",
        availability: "",
        totalChargers: "",
        pricePerUnit: "",
        openTime: "06:00",
        closeTime: "22:00",
        amenities: "",
        rating: "",
        reviews: "",
      })
      setEditingId(null)
      fetchStations()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to save station")
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this station?")) return

    try {
      const response = await fetch(`/api/admin/charging-stations?id=${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete station")
      }

      fetchStations()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to delete station")
    }
  }

  function handleEdit(station: ChargingStation) {
    setFormData({
      name: station.name,
      city: station.location.city,
      address: station.location.address,
      latitude: station.location.latitude.toString(),
      longitude: station.location.longitude.toString(),
      chargerType: station.chargerType,
      power: station.power.toString(),
      availability: station.availability.toString(),
      totalChargers: station.totalChargers.toString(),
      pricePerUnit: station.pricePerUnit.toString(),
      openTime: station.operatingHours.open,
      closeTime: station.operatingHours.close,
      amenities: station.amenities.join(", "),
      rating: station.rating.toString(),
      reviews: station.reviews.toString(),
    })
    setEditingId(station._id)
  }

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />

      <main className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Manage Charging Stations</h1>
          <p className="text-muted-foreground">Add, edit, or remove charging stations from the network</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>{editingId ? "Edit Station" : "Add New Station"}</CardTitle>
              <CardDescription>Fill in the charging station details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Station Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="chargerType">Charger Type</Label>
                    <Select
                      value={formData.chargerType}
                      onValueChange={(value) => setFormData({ ...formData, chargerType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DC Fast">DC Fast</SelectItem>
                        <SelectItem value="AC Level 2">AC Level 2</SelectItem>
                        <SelectItem value="AC Level 1">AC Level 1</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="latitude">Latitude</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="0.0001"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="longitude">Longitude</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="0.0001"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="power">Power (kW)</Label>
                    <Input
                      id="power"
                      type="number"
                      value={formData.power}
                      onChange={(e) => setFormData({ ...formData, power: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="pricePerUnit">Price per Unit (₹/kWh)</Label>
                    <Input
                      id="pricePerUnit"
                      type="number"
                      step="0.01"
                      value={formData.pricePerUnit}
                      onChange={(e) => setFormData({ ...formData, pricePerUnit: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="availability">Available Chargers</Label>
                    <Input
                      id="availability"
                      type="number"
                      value={formData.availability}
                      onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="totalChargers">Total Chargers</Label>
                    <Input
                      id="totalChargers"
                      type="number"
                      value={formData.totalChargers}
                      onChange={(e) => setFormData({ ...formData, totalChargers: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="openTime">Opening Time</Label>
                    <Input
                      id="openTime"
                      type="time"
                      value={formData.openTime}
                      onChange={(e) => setFormData({ ...formData, openTime: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="closeTime">Closing Time</Label>
                    <Input
                      id="closeTime"
                      type="time"
                      value={formData.closeTime}
                      onChange={(e) => setFormData({ ...formData, closeTime: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="amenities">Amenities (comma-separated)</Label>
                  <Textarea
                    id="amenities"
                    value={formData.amenities}
                    onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                    placeholder="WiFi, Cafe, Restroom, Parking"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="rating">Rating</Label>
                    <Input
                      id="rating"
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      value={formData.rating}
                      onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="reviews">Number of Reviews</Label>
                    <Input
                      id="reviews"
                      type="number"
                      value={formData.reviews}
                      onChange={(e) => setFormData({ ...formData, reviews: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">
                    <Plus className="mr-2 h-4 w-4" />
                    {editingId ? "Update Station" : "Add Station"}
                  </Button>
                  {editingId && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setEditingId(null)
                        setFormData({
                          name: "",
                          city: "",
                          address: "",
                          latitude: "",
                          longitude: "",
                          chargerType: "DC Fast",
                          power: "",
                          availability: "",
                          totalChargers: "",
                          pricePerUnit: "",
                          openTime: "06:00",
                          closeTime: "22:00",
                          amenities: "",
                          rating: "",
                          reviews: "",
                        })
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Stations List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Charging Stations ({stations.length})</CardTitle>
                <CardDescription>Manage all charging stations in the network</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading stations...</div>
                ) : stations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No charging stations yet. Add one to get started.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stations.map((station) => (
                      <div key={station._id} className="border rounded-lg p-4 hover:bg-accent transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold">{station.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {station.location.address}, {station.location.city}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(station)}>
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(station._id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Type:</span> {station.chargerType}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Power:</span> {station.power} kW
                          </div>
                          <div>
                            <span className="text-muted-foreground">Available:</span> {station.availability}/
                            {station.totalChargers}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Price:</span> ₹{station.pricePerUnit}/kWh
                          </div>
                          <div>
                            <span className="text-muted-foreground">Hours:</span> {station.operatingHours?.open ?? "—"} - {station.operatingHours?.close ?? "—"}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Rating:</span> {station.rating} ({station.reviews}{" "}
                            reviews)
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
