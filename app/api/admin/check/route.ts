import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth-server"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ isAdmin: false }, { status: 200 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ isAdmin: false }, { status: 200 })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne({ _id: new ObjectId(decoded.userId) })

    return NextResponse.json({
      isAdmin: user?.role === "admin",
      user: user
        ? {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          }
        : null,
    })
  } catch (error) {
    return NextResponse.json({ isAdmin: false }, { status: 200 })
  }
}
