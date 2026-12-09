import { Check } from "lucide-react"
import type { Tour } from "@/lib/types"
import { AgencyBadge } from "./agency-badge"
import { BalanceStatus } from "./balance-status"
import { TourContact, TourDirections, TourTasks } from "./tour-extras"

const SUBTITLE = "mt-3.5 mb-1.5 font-sans text-[13px] font-bold tracking-normal text-soft"

/** Ficha del tour dentro del detalle del día: logística, pagos, contacto, pendientes, indicaciones e incluye. */
export function TourSection({
  tour,
  travelers,
  onToggleBalance,
  onToggleTask,
}: {
  tour: Tour
  travelers?: number
  onToggleBalance?: (paid: boolean) => void
  onToggleTask?: (taskId: string, done: boolean) => void
}) {
  const agencyName = tour.agency?.shortName ?? "la agencia"
  const hasBalance = tour.balanceDue !== null
  const rows: [string, React.ReactNode, boolean?][] = [
    ...tour.details.map((d): [string, string] => [d.label, d.value]),
    ...(hasBalance
      ? [
          [
            `Saldo con ${agencyName}`,
            <BalanceStatus
              key="balance"
              tour={tour}
              travelers={travelers}
              onToggle={tour.balanceDue ? onToggleBalance : undefined}
            />,
          ] as [string, React.ReactNode],
        ]
      : []),
    // Otros pagos del día (tasa portuaria…); sin saldo registrado, es lo único que hay.
    ...(tour.paymentDue || !hasBalance
      ? [[hasBalance ? "Otros pagos" : "Pagar ese día", <b key="pay">{tour.paymentDue ?? "Nada"}</b>] as [string, React.ReactNode]]
      : []),
    ...(tour.contactName || tour.contactPhone
      ? [["Contacto", <TourContact key="contact" tour={tour} />] as [string, React.ReactNode]]
      : []),
    ...(tour.directions ? [] : [["Indicaciones", "Pendientes de agregar", true] as [string, string, boolean]]),
  ]
  return (
    <section className="mt-[22px] border-t border-line pt-4" aria-label={tour.name}>
      <div className="mb-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <h3 className="text-[22px] font-extrabold">{tour.name}</h3>
        <AgencyBadge agency={tour.agency} />
      </div>
      <dl>
        {rows.map(([label, value, muted]) => (
          <div key={label} className="grid grid-cols-[118px_minmax(0,1fr)] gap-3 border-b border-line py-[9px] text-[15px]">
            <dt className="text-sm font-semibold text-soft">{label}</dt>
            <dd className={muted ? "text-soft" : undefined}>{value}</dd>
          </div>
        ))}
      </dl>
      {tour.tasks.length > 0 && (
        <>
          <h4 className={SUBTITLE}>Por hacer</h4>
          <TourTasks tasks={tour.tasks} onToggle={onToggleTask} />
        </>
      )}
      {tour.directions && (
        <>
          <h4 className={SUBTITLE}>Indicaciones de {agencyName}</h4>
          <TourDirections text={tour.directions} />
        </>
      )}
      {tour.inclusions.length > 0 && (
        <>
          <h4 className={SUBTITLE}>Incluye</h4>
          <ul className="grid gap-1 text-[15px]">
            {tour.inclusions.map((item) => (
              <li key={item.id} className="relative pl-6">
                <Check aria-hidden="true" strokeWidth={3.5} className="absolute top-1 left-0.5 size-3.5 text-done" />
                {item.description}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
