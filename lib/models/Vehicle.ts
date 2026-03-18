import type { ObjectId } from "mongodb"

export interface Vehicle {
  _id?: ObjectId
  userId: ObjectId
  make: string
  model: string
  year: number
  batteryCapacity: number // in kWh
  currentCharge: number // percentage 0-100
  efficiency: number // km per kWh
  range: number // calculated range in km
  createdAt: Date
  updatedAt: Date
}
