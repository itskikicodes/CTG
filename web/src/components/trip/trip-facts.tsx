import { Card } from "@/components/ui/card"
import type { TripFact } from "@/lib/types"

export function TripFacts({ facts }: { facts: TripFact[] }) {
  if (!facts.length) return null
  return (
    <dl
      className="wrap mt-4 grid gap-2.5"
      style={{ gridTemplateColumns: `repeat(${Math.min(facts.length, 3)}, minmax(0, 1fr))` }}
    >
      {facts.map((fact) => (
        <Card key={fact.id} variant="fact">
          <dt className="text-[13px] font-semibold text-soft">{fact.label}</dt>
          <dd className="text-[15px] font-bold">{fact.value}</dd>
        </Card>
      ))}
    </dl>
  )
}
