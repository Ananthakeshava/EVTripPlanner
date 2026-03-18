import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    if (!query) {
      return NextResponse.json({ error: "Query parameter is required" }, { status: 400 })
    }

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "Google Maps API key not configured" }, { status: 500 })
    }

    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(query)}&components=country:IN&key=${apiKey}`,
      {
        headers: {
          "User-Agent": "EV-Trip-Planner/1.0",
        },
      },
    )

    if (!response.ok) {
      throw new Error("Geocoding service unavailable")
    }

    const data = await response.json()

    if (data.status !== "OK") {
      throw new Error(`Geocoding failed: ${data.status}`)
    }

    const results = data.results.slice(0, 5).map((item: any) => ({
      name: item.formatted_address,
      latitude: item.geometry.location.lat,
      longitude: item.geometry.location.lng,
    }))

    return NextResponse.json({ results })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Geocoding failed" }, { status: 500 })
  }
}
