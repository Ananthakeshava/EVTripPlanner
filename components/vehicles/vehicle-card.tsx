"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Vehicle } from "@/lib/models/Vehicle"
import { Car, Battery, Zap, Edit, Trash2 } from "lucide-react"

interface VehicleCardProps {
  vehicle: Vehicle
  onEdit: (vehicle: Vehicle) => void
  onDelete: (vehicleId: string) => void
}

export function VehicleCard({ vehicle, onEdit, onDelete }: VehicleCardProps) {
  const getBatteryColor = (charge: number) => {
    if (charge >= 80) return "bg-green-500"
    if (charge >= 50) return "bg-yellow-500"
    if (charge >= 20) return "bg-orange-500"
    return "bg-red-500"
  }

  const getBatteryStatus = (charge: number) => {
    if (charge >= 80) return "Excellent"
    if (charge >= 50) return "Good"
    if (charge >= 20) return "Low"
    return "Critical"
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Car className="h-5 w-5" />
            {vehicle.make} {vehicle.model}
          </CardTitle>
          <Badge variant="secondary">{vehicle.year}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Battery className="h-4 w-4" />
              Battery Status
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-muted rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${getBatteryColor(vehicle.currentCharge)}`}
                  style={{ width: `${vehicle.currentCharge}%` }}
                />
              </div>
              <span className="text-sm font-medium">{vehicle.currentCharge}%</span>
            </div>
            <p className="text-xs text-muted-foreground">{getBatteryStatus(vehicle.currentCharge)}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Zap className="h-4 w-4" />
              Current Range
            </div>
            <p className="text-2xl font-bold text-green-400">{vehicle.range} km</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2 border-t">
          <div>
            <p className="text-xs text-muted-foreground">Battery Capacity</p>
            <p className="font-medium">{vehicle.batteryCapacity} kWh</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Efficiency</p>
            <p className="font-medium">{vehicle.efficiency} km/kWh</p>
          </div>
        </div>

        <div className="flex gap-2 pt-4">
          <Button variant="outline" size="sm" onClick={() => onEdit(vehicle)} className="flex-1">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(vehicle._id!.toString())}
            className="flex-1 text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
