"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { refreshTripAction, saveObservationAction, toggleActivityAction, toggleTourPaidAction, toggleTourTaskAction } from "@/app/viajes/[slug]/actions"
import type { ItineraryDay, Tour, Trip } from "@/lib/types"
import { AgencyGuides } from "./agency-guides"
import { DayCard, dayAnchor } from "./day-card"
import { DayDialog } from "./day-dialog"

const POLL_MS = 15_000

type Sync = "shared" | "saving" | "offline"
const SYNC_LABEL: Record<Sync, string> = {
  shared: "Compartido con el grupo",
  saving: "Guardando…",
  offline: "Sin conexión por ahora: puede no estar al día",
}

/**
 * Tarjetas de los días + detalle. Las marcas y observaciones se guardan en la
 * API (compartidas) con actualización optimista, y el tablero se refresca cada
 * 15 s y al volver a la pestaña para ver lo que marcó el resto del grupo.
 */
export function ItineraryBoard({ trip, legend }: { trip: Trip; legend?: React.ReactNode }) {
  const [days, setDays] = useState(trip.days)
  const [openId, setOpenId] = useState<string | null>(null)
  const [sync, setSync] = useState<Sync>("shared")
  const [tourList, setTourList] = useState(trip.tours)
  const tours = useMemo(() => new Map<string, Tour>(tourList.map((t) => [t.id, t])), [tourList])

  const openIndex = days.findIndex((d) => d.id === openId)
  const openDay = openIndex >= 0 ? days[openIndex] : null

  const patchDay = (dayId: string, fn: (d: ItineraryDay) => ItineraryDay) =>
    setDays((prev) => prev.map((d) => (d.id === dayId ? fn(d) : d)))

  // ----- Sincronización con el grupo
  const refresh = useCallback(async () => {
    try {
      const fresh = await refreshTripAction(trip.slug)
      if (fresh) {
        setDays(fresh.days)
        setTourList(fresh.tours)
      }
      setSync("shared")
    } catch {
      setSync("offline")
    }
  }, [trip.slug])

  useEffect(() => {
    const id = setInterval(refresh, POLL_MS)
    const onVisible = () => document.visibilityState === "visible" && refresh()
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [refresh])

  // ----- Enlace directo a un día (#dia-2026-12-13)
  useEffect(() => {
    const route = () => {
      const match = days.find((d) => `#${dayAnchor(d)}` === location.hash)
      if (match) setOpenId(match.id)
    }
    route()
    window.addEventListener("hashchange", route)
    return () => window.removeEventListener("hashchange", route)
    // Solo al montar: los días cambian al refrescar, pero las fechas no.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function open(day: ItineraryDay) {
    setOpenId(day.id)
    history.replaceState(null, "", `#${dayAnchor(day)}`)
  }

  function close() {
    const day = openDay
    setOpenId(null)
    history.replaceState(null, "", location.pathname + location.search)
    if (day) document.getElementById(dayAnchor(day))?.focus({ preventScroll: true })
  }

  function navigate(step: -1 | 1) {
    const next = days[openIndex + step]
    if (next) open(next)
  }

  // ----- Mutaciones optimistas
  async function toggle(activityId: string, completed: boolean) {
    if (!openDay) return
    const dayId = openDay.id
    const setCompleted = (value: string | null) =>
      patchDay(dayId, (d) => ({
        ...d,
        activities: d.activities.map((a) => (a.id === activityId ? { ...a, completedAt: value } : a)),
      }))
    const previous = openDay.activities.find((a) => a.id === activityId)?.completedAt ?? null
    setCompleted(completed ? new Date().toISOString() : null)
    setSync("saving")
    try {
      const { completedAt } = await toggleActivityAction(activityId, completed)
      setCompleted(completedAt)
      setSync("shared")
    } catch {
      setCompleted(previous)
      setSync("offline")
    }
  }

  async function toggleBalance(tourId: string, paid: boolean) {
    const setPaidAt = (value: string | null) =>
      setTourList((prev) => prev.map((t) => (t.id === tourId ? { ...t, balancePaidAt: value } : t)))
    const previous = tours.get(tourId)?.balancePaidAt ?? null
    setPaidAt(paid ? new Date().toISOString() : null)
    setSync("saving")
    try {
      const { balancePaidAt } = await toggleTourPaidAction(tourId, paid)
      setPaidAt(balancePaidAt)
      setSync("shared")
    } catch {
      setPaidAt(previous)
      setSync("offline")
    }
  }

  async function toggleTask(taskId: string, done: boolean) {
    const setDoneAt = (value: string | null) =>
      setTourList((prev) =>
        prev.map((t) => ({ ...t, tasks: t.tasks.map((k) => (k.id === taskId ? { ...k, doneAt: value } : k)) }))
      )
    const previous = tourList.flatMap((t) => t.tasks).find((k) => k.id === taskId)?.doneAt ?? null
    setDoneAt(done ? new Date().toISOString() : null)
    setSync("saving")
    try {
      const { doneAt } = await toggleTourTaskAction(taskId, done)
      setDoneAt(doneAt)
      setSync("shared")
    } catch {
      setDoneAt(previous)
      setSync("offline")
    }
  }

  async function saveObservation(text: string) {
    if (!openDay) return false
    const dayId = openDay.id
    try {
      const { observation } = await saveObservationAction(dayId, text)
      patchDay(dayId, (d) => ({ ...d, observation }))
      setSync("shared")
      return true
    } catch {
      setSync("offline")
      return false
    }
  }

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
        <h2 className="text-[clamp(26px,4vw,34px)] font-extrabold">Día por día</h2>
        <span className="text-[13px] font-semibold text-soft" aria-live="polite">
          {SYNC_LABEL[sync]}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3.5 min-[700px]:grid-cols-2 min-[700px]:gap-[18px]">
        {days.map((day) => (
          <DayCard key={day.id} day={day} tours={tours} onOpen={() => open(day)} />
        ))}
      </div>

      {legend}

      <AgencyGuides
        tours={tourList}
        days={days}
        travelers={trip.travelersCount}
        onToggleBalance={toggleBalance}
        onToggleTask={toggleTask}
      />

      <DayDialog
        day={openDay}
        tours={tours}
        hasPrev={openIndex > 0}
        hasNext={openIndex >= 0 && openIndex < days.length - 1}
        onClose={close}
        onNavigate={navigate}
        onToggle={toggle}
        travelers={trip.travelersCount}
        onToggleBalance={toggleBalance}
        onToggleTask={toggleTask}
        onSaveObservation={saveObservation}
      />
    </>
  )
}
