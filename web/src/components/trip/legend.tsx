import { Badge } from "@/components/ui/badge"
import type { Agency } from "@/lib/types"
import { AgencyBadge } from "./agency-badge"

export function Legend({ agencies }: { agencies: Agency[] }) {
  return (
    <ul aria-label="Leyenda" className="mt-[18px] flex flex-wrap gap-x-4 gap-y-2.5 text-[13px] text-soft">
      {agencies.map((agency) => (
        <li key={agency.id} className="flex items-center gap-1.5">
          <AgencyBadge agency={agency} /> {agency.name}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <Badge variant="rest">Descanso</Badge> levantarse tarde y piscina
      </li>
      <li className="flex items-center gap-1.5">
        <Badge variant="done">✓ Listo</Badge> todo el día marcado
      </li>
    </ul>
  )
}
