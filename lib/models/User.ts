import type { ObjectId } from "mongodb"

export interface User {
  _id?: ObjectId
  email: string
  password: string
  name: string
  role: "user" | "admin"
  createdAt: Date
  updatedAt: Date
}

export interface UserProfile {
  _id?: ObjectId
  userId: ObjectId
  name: string
  email: string
  phone?: string
  createdAt: Date
  updatedAt: Date
}
