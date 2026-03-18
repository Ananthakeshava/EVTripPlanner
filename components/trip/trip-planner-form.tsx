// "use client"

// import type React from "react"

// import { useState } from "react"
// import { Button } from "@/components/ui/button"
// import { Label } from "@/components/ui/label"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Alert, AlertDescription } from "@/components/ui/alert"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// import { Loader2, Navigation, AlertCircle } from "lucide-react"
// import { PRESET_VEHICLES, PRESET_LOCATIONS } from "@/lib/constants/preset-data"

// interface TripPlannerFormProps {
//   onTripPlanned: (tripData: any) => void
// }

// export function TripPlannerForm({ onTripPlanned }: TripPlannerFormProps) {
//   const [selectedVehicleId, setSelectedVehicleId] = useState("")
//   const [selectedStartId, setSelectedStartId] = useState("")
//   const [selectedEndId, setSelectedEndId] = useState("")
//   const [isLoading, setIsLoading] = useState(false)
//   const [error, setError] = useState("")

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setIsLoading(true)
//     setError("")

//     if (!selectedVehicleId) {
//       setError("Please select a vehicle")
//       setIsLoading(false)
//       return
//     }
//     if (!selectedStartId) {
//       setError("Please select a starting location")
//       setIsLoading(false)
//       return
//     }
//     if (!selectedEndId) {
//       setError("Please select a destination")
//       setIsLoading(false)
//       return
//     }
//     if (selectedStartId === selectedEndId) {
//       setError("Starting location and destination must be different")
//       setIsLoading(false)
//       return
//     }

//     try {
//       const vehicle = PRESET_VEHICLES.find((v) => v.id === selectedVehicleId)
//       const startLocation = PRESET_LOCATIONS.find((l) => l.id === selectedStartId)
//       const endLocation = PRESET_LOCATIONS.find((l) => l.id === selectedEndId)

//       if (!vehicle || !startLocation || !endLocation) {
//         setError("Invalid selection. Please try again.")
//         setIsLoading(false)
//         return
//       }

//       const response = await fetch("/api/trip/plan", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           vehicle: {
//             ...vehicle,
//             // keep the vehicle's own currentCharge if present; fallback to 80
//             currentCharge: (vehicle as any).currentCharge ?? 80,
//           },
//           startLocation: {
//             ...startLocation,
//             latitude: startLocation.latitude,
//             longitude: startLocation.longitude,
//             name: startLocation.name,
//           },
//           endLocation: {
//             ...endLocation,
//             latitude: endLocation.latitude,
//             longitude: endLocation.longitude,
//             name: endLocation.name,
//           },
//         }),
//       })

//       const data = await response.json()

//       if (response.ok) {
//         onTripPlanned(data)
//       } else {
//         setError(data.error || "Failed to plan trip")
//       }
//     } catch (error) {
//       setError("Network error. Please try again.")
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <Card className="w-full max-w-2xl mx-auto">
//       <CardHeader>
//         <CardTitle className="flex items-center gap-2">
//           <Navigation className="h-5 w-5" />
//           Plan Your EV Trip
//         </CardTitle>
//         <CardDescription>
//           Select your vehicle and trip details to find the best route with charging stations
//         </CardDescription>
//       </CardHeader>
//       <CardContent>
//         <form onSubmit={handleSubmit} className="space-y-6">
//           {error && (
//             <Alert variant="destructive">
//               <AlertCircle className="h-4 w-4" />
//               <AlertDescription>{error}</AlertDescription>
//             </Alert>
//           )}

//           <div className="space-y-2">
//             <Label htmlFor="vehicle">Select Your Vehicle</Label>
//             <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
//               <SelectTrigger id="vehicle">
//                 <SelectValue placeholder="Choose your vehicle" />
//               </SelectTrigger>
//               <SelectContent>
//                 {PRESET_VEHICLES.map((vehicle) => (
//                   <SelectItem key={vehicle.id} value={vehicle.id}>
//                     {vehicle.make} {vehicle.model} ({vehicle.range}km range)
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>

//           <div className="space-y-4">
//             <div className="space-y-2">
//               <Label htmlFor="startLocation">From</Label>
//               <Select value={selectedStartId} onValueChange={setSelectedStartId}>
//                 <SelectTrigger id="startLocation">
//                   <SelectValue placeholder="Select starting location" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {PRESET_LOCATIONS.map((location) => (
//                     <SelectItem key={location.id} value={location.id}>
//                       {location.name}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="endLocation">To</Label>
//               <Select value={selectedEndId} onValueChange={setSelectedEndId}>
//                 <SelectTrigger id="endLocation">
//                   <SelectValue placeholder="Select destination" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {PRESET_LOCATIONS.map((location) => (
//                     <SelectItem key={location.id} value={location.id}>
//                       {location.name}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           <Button
//             type="submit"
//             className="w-full"
//             disabled={isLoading || !selectedVehicleId || !selectedStartId || !selectedEndId}
//           >
//             {isLoading ? (
//               <>
//                 <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                 Planning Trip...
//               </>
//             ) : (
//               "Plan Trip"
//             )}
//           </Button>
//         </form>
//       </CardContent>
//     </Card>
//   )
// }


"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Navigation, AlertCircle } from "lucide-react"
import { PRESET_VEHICLES, PRESET_LOCATIONS } from "@/lib/constants/preset-data"

interface TripPlannerFormProps {
  onTripPlanned: (tripData: any) => void
}

export function TripPlannerForm({ onTripPlanned }: TripPlannerFormProps) {
  const [selectedVehicleId, setSelectedVehicleId] = useState("")
  const [selectedStartId, setSelectedStartId] = useState("")
  const [selectedEndId, setSelectedEndId] = useState("")
  const [batteryCharge, setBatteryCharge] = useState<number>(80)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (!selectedVehicleId) {
      setError("Please select a vehicle")
      setIsLoading(false)
      return
    }

    if (!selectedStartId) {
      setError("Please select a starting location")
      setIsLoading(false)
      return
    }

    if (!selectedEndId) {
      setError("Please select a destination")
      setIsLoading(false)
      return
    }

    if (selectedStartId === selectedEndId) {
      setError("Starting location and destination must be different")
      setIsLoading(false)
      return
    }

    if (batteryCharge < 0 || batteryCharge > 100) {
      setError("Battery charge must be between 0 and 100")
      setIsLoading(false)
      return
    }

    try {
      const vehicle = PRESET_VEHICLES.find((v) => v.id === selectedVehicleId)
      const startLocation = PRESET_LOCATIONS.find((l) => l.id === selectedStartId)
      const endLocation = PRESET_LOCATIONS.find((l) => l.id === selectedEndId)

      if (!vehicle || !startLocation || !endLocation) {
        setError("Invalid selection. Please try again.")
        setIsLoading(false)
        return
      }

      const response = await fetch("/api/trip/plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vehicle: {
            ...vehicle,
            currentCharge: batteryCharge, // 🔋 user-set battery
          },
          startLocation: {
            ...startLocation,
            latitude: startLocation.latitude,
            longitude: startLocation.longitude,
            name: startLocation.name,
          },
          endLocation: {
            ...endLocation,
            latitude: endLocation.latitude,
            longitude: endLocation.longitude,
            name: endLocation.name,
          },
        }),
      })

      const data = await response.json()

      if (response.ok) {
        onTripPlanned(data)
      } else {
        setError(data.error || "Failed to plan trip")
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
        <CardTitle className="flex items-center gap-2">
          <Navigation className="h-5 w-5" />
          Plan Your EV Trip
        </CardTitle>
        <CardDescription>
          Select your vehicle, battery level, and trip details to calculate feasibility.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Vehicle Selection */}
          <div className="space-y-2">
            <Label htmlFor="vehicle">Select Your Vehicle</Label>
            <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
              <SelectTrigger id="vehicle">
                <SelectValue placeholder="Choose your vehicle" />
              </SelectTrigger>
              <SelectContent>
                {PRESET_VEHICLES.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.make} {vehicle.model} ({vehicle.range}km range)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Battery Input */}
          <div className="space-y-2">
            <Label htmlFor="batteryCharge">Current Battery Charge (%)</Label>
            <input
              id="batteryCharge"
              type="number"
              min="0"
              max="100"
              value={batteryCharge}
              onChange={(e) => setBatteryCharge(Number(e.target.value))}
              className="w-full border rounded-md p-2"
              placeholder="Enter battery percentage"
            />
          </div>

          {/* Location Selection */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="startLocation">From</Label>
              <Select value={selectedStartId} onValueChange={setSelectedStartId}>
                <SelectTrigger id="startLocation">
                  <SelectValue placeholder="Select starting location" />
                </SelectTrigger>
                <SelectContent>
                  {PRESET_LOCATIONS.map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      {location.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="endLocation">To</Label>
              <Select value={selectedEndId} onValueChange={setSelectedEndId}>
                <SelectTrigger id="endLocation">
                  <SelectValue placeholder="Select destination" />
                </SelectTrigger>
                <SelectContent>
                  {PRESET_LOCATIONS.map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      {location.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={
              isLoading ||
              !selectedVehicleId ||
              !selectedStartId ||
              !selectedEndId
            }
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Planning Trip...
              </>
            ) : (
              "Plan Trip"
            )}
          </Button>

        </form>
      </CardContent>
    </Card>
  )
}
