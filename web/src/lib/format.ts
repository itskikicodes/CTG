// Formateo en español de fechas "YYYY-MM-DD" (días de calendario, sin zona horaria).
import type { ItineraryDay, Trip, Tour } from "./types"

const WEEKDAYS_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
]
const MONTHS_SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

function parse(date: string) {
  const [y, m, d] = date.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export const dayOfMonth = (date: string) => parse(date).getUTCDate()
export const weekdayShort = (date: string) => WEEKDAYS_SHORT[parse(date).getUTCDay()]
export const monthName = (date: string) => MONTHS[parse(date).getUTCMonth()]
export const monthShort = (date: string) => MONTHS_SHORT[parse(date).getUTCMonth()]

/** "sábado 12 de diciembre" (para lectores de pantalla) */
export function spokenDate(date: string) {
  const d = parse(date)
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}`
}

/** "12 al 21 de diciembre" · "28 de diciembre al 3 de enero" */
export function dateRange(start: string, end: string) {
  const a = parse(start)
  const b = parse(end)
  const tail = `${b.getUTCDate()} de ${MONTHS[b.getUTCMonth()]}`
  if (a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth()) {
    return `${a.getUTCDate()} al ${tail}`
  }
  return `${a.getUTCDate()} de ${MONTHS[a.getUTCMonth()]} al ${tail}`
}

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** "12 al 21 de diciembre · 6 personas" */
export function tripSubtitle(trip: Pick<Trip, "startDate" | "endDate" | "travelersCount">) {
  return `${dateRange(trip.startDate, trip.endDate)} · ${plural(trip.travelersCount, "persona", "personas")}`
}

export function doneCount(day: ItineraryDay) {
  return day.activities.filter((a) => a.completedAt).length
}

export function isDayDone(day: ItineraryDay) {
  return day.activities.length > 0 && doneCount(day) === day.activities.length
}

export function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max)}…` : text
}

const COP = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 })
/** 390000 → "COP 390.000" */
export const formatCop = (amount: number) => `COP ${COP.format(amount)}`

export type BalanceStatus = "unknown" | "paid-full" | "pending" | "paid"
export function balanceStatus(tour: Pick<Tour, "balanceDue" | "balancePaidAt">): BalanceStatus {
  if (tour.balanceDue === null) return "unknown"
  if (tour.balanceDue === 0) return "paid-full"
  return tour.balancePaidAt ? "paid" : "pending"
}
