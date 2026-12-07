import { Badge } from "@/components/ui/badge"
import { cardVariants } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { dayOfMonth, doneCount, isDayDone, monthShort, plural, spokenDate, truncate, weekdayShort } from "@/lib/format"
import type { ItineraryDay, Tour } from "@/lib/types"
import { AgencyBadge } from "./agency-badge"

export function dayAnchor(day: Pick<ItineraryDay, "dayDate">) {
  return `dia-${day.dayDate}`
}

export function DayCard({
  day,
  tours,
  onOpen,
}: {
  day: ItineraryDay
  tours: Map<string, Tour>
  onOpen: () => void
}) {
  const done = doneCount(day)
  const total = day.activities.length
  const tourCount = day.activities.filter((a) => a.tourId).length
  const summary = done
    ? `${done} de ${total} hechos`
    : tourCount
      ? plural(tourCount, "tour", "tours")
      : "Por su cuenta"

  return (
    <button
      type="button"
      id={dayAnchor(day)}
      onClick={onOpen}
      aria-label={`${spokenDate(day.dayDate)}, ${day.title ?? "sin título"}`}
      className={cn(cardVariants({ variant: "day" }), day.isRestDay && "bg-rest")}
    >
      <div className="mb-3 flex items-end gap-3">
        <span className={cn("font-soft text-5xl font-extrabold", day.isRestDay ? "text-pink" : "text-orange")}>
          {dayOfMonth(day.dayDate)}
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-bold text-soft">
            {weekdayShort(day.dayDate)} · {monthShort(day.dayDate)}
            {day.isRestDay && <Badge variant="rest">Descanso</Badge>}
            {isDayDone(day) && <Badge variant="done">✓ Listo</Badge>}
          </div>
          <h3 className="text-[22px] font-bold">{day.title ?? "Por definir"}</h3>
        </div>
      </div>

      <ul className="grid flex-1 gap-1">
        {day.activities.map((a) => {
          const tour = a.tourId ? tours.get(a.tourId) : undefined
          return (
            <li key={a.id} className="grid grid-cols-[18px_72px_minmax(0,1fr)] items-baseline gap-1.5 text-[15px]">
              <i className="text-[13px] font-extrabold text-done not-italic">{a.completedAt ? "✓" : ""}</i>
              <span className="text-sm font-semibold whitespace-nowrap text-soft">{a.timeLabel}</span>
              <span
                className={cn(
                  tour && "font-extrabold",
                  a.completedAt && "text-soft line-through decoration-soft/60"
                )}
              >
                {a.description}
                {tour && <AgencyBadge agency={tour.agency} className="ml-1.5" />}
              </span>
            </li>
          )
        })}
      </ul>

      {day.observation && (
        <div className="mt-2.5 rounded-xl bg-background px-2.5 py-2 text-sm wrap-anywhere text-soft">
          <b className="font-bold text-ink">Obs:</b> {truncate(day.observation, 110)}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-dashed border-line pt-2.5 text-sm font-bold text-orange-ink">
        <span>Ver detalle</span>
        <small className="text-[13px] font-semibold text-soft">{summary}</small>
      </div>
    </button>
  )
}
