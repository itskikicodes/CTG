import { Check } from "lucide-react"
import type { Tour } from "@/lib/types"
import { AgencyBadge } from "./agency-badge"

/** Ficha del tour dentro del detalle del día: logística, pago e incluye. */
export function TourSection({ tour }: { tour: Tour }) {
  const rows: [string, React.ReactNode, boolean?][] = [
    ...tour.details.map((d): [string, string] => [d.label, d.value]),
    ["Pagar ese día", <b key="pay">{tour.paymentDue ?? "Nada"}</b>],
    ["Indicaciones", tour.directions ?? "Pendientes de agregar", !tour.directions],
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
      {tour.inclusions.length > 0 && (
        <>
          <h4 className="mt-3.5 mb-1.5 font-sans text-[13px] font-bold tracking-normal text-soft">Incluye</h4>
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
