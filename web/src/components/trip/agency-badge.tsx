import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Agency } from "@/lib/types"

export function AgencyBadge({ agency, className }: { agency: Agency | null | undefined; className?: string }) {
  if (!agency) return null
  return (
    <Badge variant={agency.tone} title={agency.name} className={cn("align-[1px]", className)}>
      {agency.shortName}
    </Badge>
  )
}
