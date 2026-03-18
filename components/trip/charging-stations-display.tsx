import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Zap, Clock, DollarSign, Star } from "lucide-react"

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

interface ChargingStationsDisplayProps {
  stations: ChargingStation[]
  title?: string
}

export function ChargingStationsDisplay({
  stations,
  title = "Charging Stations Along Route",
}: ChargingStationsDisplayProps) {
  if (!stations || stations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No charging stations found along this route.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>Available charging stations for your trip</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {stations.map((station) => (
            <div key={station._id} className="border rounded-lg p-4 hover:bg-accent transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{station.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                    <MapPin className="h-4 w-4" />
                    {station.location.address}, {station.location.city}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{station.rating}</span>
                  <span className="text-sm text-muted-foreground">({station.reviews})</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-blue-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Type</p>
                    <p className="font-semibold text-sm">{station.chargerType}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-green-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Power</p>
                    <p className="font-semibold text-sm">{station.power} kW</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-orange-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Hours</p>
                    <p className="font-semibold text-sm">
                      {(station.operatingHours?.open ?? "—")} - {(station.operatingHours?.close ?? "—")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-purple-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Price</p>
                    <p className="font-semibold text-sm">₹{station.pricePerUnit}/kWh</p>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-xs text-muted-foreground mb-2">Availability</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, Math.max(0, ((station.availability ?? 0) / Math.max(1, station.totalChargers ?? 1)) * 100))}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {(station.availability ?? 0)} of {(station.totalChargers ?? 0)} chargers available
                </p>
              </div>

              {station.amenities.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {station.amenities.map((amenity) => (
                    <Badge key={amenity} variant="secondary" className="text-xs">
                      {amenity}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
