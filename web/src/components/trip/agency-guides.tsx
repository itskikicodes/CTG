import { Card } from "@/components/ui/card"
import { balanceStatus, dayOfMonth, formatCop, weekdayShort } from "@/lib/format"
import type { Agency, ItineraryDay, Tour } from "@/lib/types"
import { BalanceStatus } from "./balance-status"
import { Contact, TourContact, TourDirections, TourTasks } from "./tour-extras"

const SUBTITLE = "font-sans text-[13px] font-bold tracking-normal text-soft"

/**
 * "Indicaciones de Talaso / Discovering": lo que cada agencia pidió hacer, los
 * pagos y los contactos. Lo detallado de cada tour está en el detalle del día.
 * Solo aparecen las agencias de las que ya hay información.
 */
export function AgencyGuides({
  tours,
  days,
  travelers,
  onToggleBalance,
  onToggleTask,
}: {
  tours: Tour[]
  days: ItineraryDay[]
  travelers: number
  onToggleBalance: (tourId: string, paid: boolean) => void
  onToggleTask: (taskId: string, done: boolean) => void
}) {
  // Fecha de cada tour = primer día en que aparece.
  const tourDay = new Map<string, string>()
  for (const day of days)
    for (const a of day.activities) if (a.tourId && !tourDay.has(a.tourId)) tourDay.set(a.tourId, day.dayDate)

  const byAgency = new Map<string, { agency: Agency; tours: Tour[] }>()
  for (const tour of [...tours].sort((a, b) => (tourDay.get(a.id) ?? "~").localeCompare(tourDay.get(b.id) ?? "~"))) {
    const hasInfo =
      tour.balanceDue !== null || tour.tasks.length || tour.contactName || tour.directions || tour.agency?.guidelines
    if (!tour.agency || !hasInfo) continue
    const group = byAgency.get(tour.agency.id) ?? { agency: tour.agency, tours: [] }
    group.tours.push(tour)
    byAgency.set(tour.agency.id, group)
  }
  if (!byAgency.size) return null

  return (
    <section aria-labelledby="indicaciones" className="mt-9">
      <h2 id="indicaciones" className="mb-3.5 text-[clamp(26px,4vw,34px)] font-extrabold">
        Indicaciones de las agencias
      </h2>
      <div className="grid gap-3.5">
        {[...byAgency.values()].map(({ agency, tours }) => {
          const tasks = tours.flatMap((t) => t.tasks.map((k) => ({ ...k, tourName: t.name })))
          const contacts = tours.filter((t) => t.contactName || t.contactPhone)
          const billed = tours.filter((t) => t.balanceDue !== null)
          const pending = tours
            .filter((t) => balanceStatus(t) === "pending")
            .reduce((sum, t) => sum + (t.balanceDue ?? 0), 0)
          return (
            <Card key={agency.id} variant="agency" data-tone={agency.tone} aria-labelledby={`agencia-${agency.code}`}>
              <h3 id={`agencia-${agency.code}`} className="text-2xl font-extrabold">
                {agency.name}
              </h3>

              {tasks.length > 0 && (
                <>
                  <h4 className={`${SUBTITLE} mt-3 mb-2`}>Por hacer</h4>
                  <TourTasks tasks={tasks} onToggle={onToggleTask} />
                </>
              )}

              {billed.length > 0 && (
              <>
              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h4 className={SUBTITLE}>Pagos</h4>
                <p className="text-sm font-bold" aria-live="polite">
                  {pending ? (
                    <>
                      Pendiente: <span className="text-orange-ink">{formatCop(pending)}</span>
                    </>
                  ) : (
                    <span className="text-done">✓ Todo pagado</span>
                  )}
                </p>
              </div>

              <ul className="mt-1">
                {billed.map((tour) => {
                  const date = tourDay.get(tour.id)
                  return (
                    <li
                      key={tour.id}
                      className="grid gap-x-4 gap-y-1 border-b border-line py-3 text-[15px] last:border-b-0 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center"
                    >
                      <div>
                        <b className="font-bold">{tour.name}</b>
                        {date && (
                          <a
                            href={`#dia-${date}`}
                            className="block text-[13px] font-semibold text-orange-ink underline-offset-2 hover:underline"
                          >
                            {weekdayShort(date)} {dayOfMonth(date)} · ver indicaciones
                          </a>
                        )}
                      </div>
                      <div>
                        <BalanceStatus
                          tour={tour}
                          travelers={travelers}
                          onToggle={balanceStatus(tour) === "paid-full" ? undefined : (paid) => onToggleBalance(tour.id, paid)}
                        />
                        {tour.paymentDue && (
                          <span className="mt-0.5 block text-[13px] font-semibold text-orange-ink">+ {tour.paymentDue}</span>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
              </>
              )}

              {agency.guidelines && (
                <>
                  <h4 className={`${SUBTITLE} mt-4 mb-2`}>Para todos sus tours</h4>
                  <TourDirections text={agency.guidelines} />
                </>
              )}

              {(contacts.length > 0 || agency.emergencyPhones.length > 0) && (
                <>
                  <h4 className={`${SUBTITLE} mt-4 mb-1`}>Contactos</h4>
                  <ul>
                    {contacts.map((tour) => (
                      <li key={tour.id} className="border-b border-line py-3 text-[15px] last:border-b-0">
                        <TourContact tour={tour} showTour />
                      </li>
                    ))}
                    {agency.emergencyPhones.map((phone) => (
                      <li key={phone} className="border-b border-line py-3 text-[15px] last:border-b-0">
                        <Contact name={`Emergencias ${agency.shortName}`} phone={phone} note="WhatsApp" />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Card>
          )
        })}
      </div>
    </section>
  )
}
