"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"
import type { Vehicle } from "@/lib/models/Vehicle"

interface VehicleFormProps {
  vehicle?: Vehicle
  onSuccess: () => void
  onCancel: () => void
}

export function VehicleForm({ vehicle, onSuccess, onCancel }: VehicleFormProps) {
  const [make, setMake] = useState(vehicle?.make || "")
  const [model, setModel] = useState(vehicle?.model || "")
  const [year, setYear] = useState(vehicle?.year?.toString() || "")
  const [batteryCapacity, setBatteryCapacity] = useState(vehicle?.batteryCapacity?.toString() || "")
  const [currentCharge, setCurrentCharge] = useState(vehicle?.currentCharge?.toString() || "")
  const [efficiency, setEfficiency] = useState(vehicle?.efficiency?.toString() || "")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const isEditing = !!vehicle

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const url = isEditing ? `/api/vehicles/${vehicle._id}` : "/api/vehicles"
      const method = isEditing ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          make,
          model,
          year,
          batteryCapacity,
          currentCharge,
          efficiency,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        onSuccess()
      } else {
        setError(data.error || `Failed to ${isEditing ? "update" : "add"} vehicle`)
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Vehicle" : "Add New Vehicle"}</CardTitle>
        <CardDescription>
          {isEditing ? "Update your vehicle information" : "Add your electric vehicle details for trip planning"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="make">Make</Label>
              <Input
                id="make"
                type="text"
                placeholder="e.g., Tesla, Tata, MG"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Input
                id="model"
                type="text"
                placeholder="e.g., Model 3, Nexon EV, ZS EV"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="number"
                placeholder="2023"
                min="2010"
                max="2025"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="batteryCapacity">Battery Capacity (kWh)</Label>
              <Input
                id="batteryCapacity"
                type="number"
                step="0.1"
                placeholder="50.0"
                value={batteryCapacity}
                onChange={(e) => setBatteryCapacity(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currentCharge">Current Charge (%)</Label>
              <Input
                id="currentCharge"
                type="number"
                min="0"
                max="100"
                placeholder="80"
                value={currentCharge}
                onChange={(e) => setCurrentCharge(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="efficiency">Efficiency (km/kWh)</Label>
              <Input
                id="efficiency"
                type="number"
                step="0.1"
                placeholder="4.5"
                value={efficiency}
                onChange={(e) => setEfficiency(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Adding..."}
                </>
              ) : (
                <>{isEditing ? "Update Vehicle" : "Add Vehicle"}</>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1 bg-transparent"
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
