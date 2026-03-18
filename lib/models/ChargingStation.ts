import type { ObjectId } from "mongodb"

export interface ChargingStation {
  _id?: ObjectId
  id?: string
  name: string
  location: {
    latitude: number
    longitude: number
    city: string
    address: string
  }
  chargerType: "DC Fast" | "AC Level 2" | "AC Level 1"
  power: number // in kW
  availability: number
  totalChargers: number
  pricePerUnit: number // in ₹/kWh
  operatingHours: {
    open: string
    close: string
  }
  amenities: string[]
  rating: number
  reviews: number
  createdAt?: Date
  updatedAt?: Date
}
