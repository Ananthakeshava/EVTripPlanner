"use client"

import { useState, useEffect } from "react"
import { VehicleCard } from "./vehicle-card"
import { VehicleForm } from "./vehicle-form"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { Vehicle } from "@/lib/models/Vehicle"
import { Plus, Car } from "lucide-react"

export function VehicleList() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)

  const fetchVehicles = async () => {
    try {
      const response = await fetch("/api/vehicles")
      const data = await response.json()

      if (response.ok) {
        setVehicles(data.vehicles)
      } else {
        setError(data.error || "Failed to fetch vehicles")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchVehicles()
  }, [])

  const handleEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle)
    setShowForm(true)
  }

  const handleDelete = async (vehicleId: string) => {
    if (!confirm("Are you sure you want to delete this vehicle?")) return

    try {
      const response = await fetch(`/api/vehicles/${vehicleId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setVehicles(vehicles.filter((v) => v._id!.toString() !== vehicleId))
      } else {
        const data = await response.json()
        setError(data.error || "Failed to delete vehicle")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    }
  }

  const handleFormSuccess = () => {
    setShowForm(false)
    setEditingVehicle(null)
    fetchVehicles()
  }

  const handleFormCancel = () => {
    setShowForm(false)
    setEditingVehicle(null)
  }

  if (showForm) {
    return (
      <VehicleForm vehicle={editingVehicle || undefined} onSuccess={handleFormSuccess} onCancel={handleFormCancel} />
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <Car className="h-12 w-12 mx-auto text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Loading your vehicles...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Manage Vehicles</h2>
          <p className="text-muted-foreground">
            Admin panel: Add and manage preset electric vehicles for trip planning
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Vehicle
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {vehicles.length === 0 ? (
        <div className="text-center py-12 space-y-4">
          <Car className="h-16 w-16 mx-auto text-muted-foreground" />
          <div>
            <h3 className="text-lg font-semibold">No vehicles added yet</h3>
            <p className="text-muted-foreground">Add electric vehicles to the preset list for users to select from</p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Vehicle
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle._id!.toString()} vehicle={vehicle} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  )
}
