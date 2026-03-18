import type { ObjectId } from "mongodb"

export interface Trip {
  _id?: ObjectId
  userId: ObjectId
  vehicleId: ObjectId
  startLocation: {
    name: string
    latitude: number
    longitude: number
  }
  endLocation: {
    name: string
    latitude: number
    longitude: number
  }
  distance: number // in km
  estimatedDuration: number // in minutes
  requiredCharge: number // percentage needed
  chargingStops: ObjectId[] // charging station IDs
  canCompleteTrip: boolean
  createdAt: Date
  updatedAt: Date
}
