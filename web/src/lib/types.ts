// Tipos de la respuesta de GET /api/trips/:slug (ver api/src/**/*.entity.ts).

export type AgencyTone = "orange" | "pink"

export interface Agency {
  id: string
  code: string
  name: string
  shortName: string
  tone: AgencyTone
  /** Indicaciones para todos sus tours, una por línea. */
  guidelines: string | null
  emergencyPhones: string[]
}

export interface TourDetail {
  id: string
  position: number
  label: string
  value: string
}

export interface TourInclusion {
  id: string
  position: number
  description: string
}

export interface TourTask {
  id: string
  position: number
  text: string
  doneAt: string | null
}

export interface Tour {
  id: string
  name: string
  agencyId: string | null
  agency: Agency | null
  /** Saldo con la agencia en COP, todo el grupo. 0 = pagado al 100% · null = sin confirmar. */
  balanceDue: number | null
  balancePaidAt: string | null
  paymentDue: string | null
  contactName: string | null
  contactPhone: string | null
  contactNote: string | null
  /** Una indicación por línea. */
  directions: string | null
  tasks: TourTask[]
  details: TourDetail[]
  inclusions: TourInclusion[]
}

export interface DayActivity {
  id: string
  position: number
  timeLabel: string
  description: string
  tourId: string | null
  completedAt: string | null
}

export interface DayNote {
  id: string
  position: number
  text: string
}

export interface ItineraryDay {
  id: string
  /** "YYYY-MM-DD" */
  dayDate: string
  title: string | null
  isRestDay: boolean
  observation: string | null
  observationUpdatedAt: string | null
  activities: DayActivity[]
  notes: DayNote[]
}

export interface TripFact {
  id: string
  position: number
  label: string
  value: string
}

export interface Trip {
  id: string
  slug: string
  title: string
  startDate: string
  endDate: string
  travelersCount: number
  timezone: string
  paymentNote: string | null
  facts: TripFact[]
  tours: Tour[]
  days: ItineraryDay[]
}
