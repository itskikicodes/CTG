"use server"

import { getTrip, setActivityCompleted, setDayObservation, setTourBalancePaid, setTourTaskDone } from "@/lib/api"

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

export async function toggleTourPaidAction(tourId: string, paid: boolean) {
  const tour = await setTourBalancePaid(tourId, paid)
  return { balancePaidAt: tour.balancePaidAt }
}

export async function toggleTourTaskAction(taskId: string, done: boolean) {
  const task = await setTourTaskDone(taskId, done)
  return { doneAt: task.doneAt }
}

/** Estado actual del viaje, para mantener al día a todo el grupo. */
export async function refreshTripAction(slug: string) {
  return getTrip(slug)
}
