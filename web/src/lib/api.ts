import "server-only"
import type { DayActivity, ItineraryDay, Tour, TourTask, Trip } from "./types"

const API_URL = process.env.API_URL ?? "http://localhost:3001/api"

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

async function request<T>(path: string, init?: { method: string; body: unknown }): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: init?.method ?? "GET",
    headers: { accept: "application/json", ...(init ? { "content-type": "application/json" } : {}) },
    body: init ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  })
  if (!res.ok) throw new ApiError(res.status, `${init?.method ?? "GET"} ${path} → ${res.status}`)
  return res.json() as Promise<T>
}

/** Devuelve el viaje o `null` si no existe. */
export async function getTrip(slug: string): Promise<Trip | null> {
  try {
    return await request<Trip>(`/trips/${encodeURIComponent(slug)}`)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

export function setActivityCompleted(id: string, completed: boolean) {
  return request<DayActivity>(`/activities/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { completed },
  })
}

export function setDayObservation(dayId: string, text: string) {
  return request<ItineraryDay>(`/days/${encodeURIComponent(dayId)}/observation`, {
    method: "PUT",
    body: { text },
  })
}

export function setTourBalancePaid(id: string, paid: boolean) {
  return request<Tour>(`/tours/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { balancePaid: paid },
  })
}

export function setTourTaskDone(id: string, done: boolean) {
  return request<TourTask>(`/tour-tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { done },
  })
}
