"use server"

import { getTrip, setActivityCompleted, setDayObservation } from "@/lib/api"

// Las mutaciones pasan por el servidor de Next: el navegador nunca habla
// directo con la API y API_URL queda privada.

export async function toggleActivityAction(activityId: string, completed: boolean) {
  const activity = await setActivityCompleted(activityId, completed)
  return { completedAt: activity.completedAt }
}

export async function saveObservationAction(dayId: string, text: string) {
  const day = await setDayObservation(dayId, text)
  return { observation: day.observation }
}

/** Estado actual del viaje, para mantener al día a todo el grupo. */
export async function refreshTripAction(slug: string) {
  return getTrip(slug)
}
