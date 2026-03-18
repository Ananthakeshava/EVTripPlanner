"use client"

import { useState } from "react"
import { TripPlannerForm } from "./trip-planner-form"
import { TripResults } from "./trip-results"
import { MapView } from "../map/map-view"

export function TripPlanner() {
  const [currentView, setCurrentView] = useState<"form" | "results" | "map">("form")
  const [tripData, setTripData] = useState<any>(null)

  const handleTripPlanned = (data: any) => {
    setTripData(data)
    setCurrentView("results")
  }

  const handleViewMap = () => {
    setCurrentView("map")
  }

  const handlePlanAnother = () => {
    setTripData(null)
    setCurrentView("form")
  }

  const handleBackToResults = () => {
    setCurrentView("results")
  }

  if (currentView === "map" && tripData) {
    return <MapView tripData={tripData} onBack={handleBackToResults} />
  }

  if (currentView === "results" && tripData) {
    return <TripResults tripData={tripData} onViewMap={handleViewMap} onPlanAnother={handlePlanAnother} />
  }

  return <TripPlannerForm onTripPlanned={handleTripPlanned} />
}
