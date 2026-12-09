import { MessageCircle, Phone } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import type { Tour, TourTask } from "@/lib/types"

/** Contacto del tour: nombre, nota y botones de llamar y WhatsApp. */
export function TourContact({ tour, showTour = false }: { tour: Tour; showTour?: boolean }) {
  if (!tour.contactName && !tour.contactPhone) return null
  return (
    <Contact
      name={tour.contactName}
      phone={tour.contactPhone}
      note={[showTour && tour.name, tour.contactNote].filter(Boolean).join(" · ")}
    />
  )
}

export function Contact({ name, phone, note }: { name?: string | null; phone?: string | null; note?: string }) {
  const digits = phone?.replace(/\D/g, "")
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <div className="min-w-0">
        <b className="font-bold">{name ?? phone}</b>
        {note && <span className="block text-[13px] text-soft">{note}</span>}
      </div>
      {digits && (
        <div className="flex gap-1.5">
          <a
            href={`tel:+${digits}`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[14px] border border-line bg-card px-3 text-[13px] font-bold whitespace-nowrap hover:bg-background"
          >
            <Phone aria-hidden="true" className="size-3.5" />
            {phone}
          </a>
          <a
            href={`https://wa.me/${digits}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`WhatsApp a ${name ?? phone}`}
            className="inline-flex size-9 items-center justify-center rounded-[14px] border border-line bg-card hover:bg-background"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
          </a>
        </div>
      )}
    </div>
  )
}

/** Pendientes que pidió la agencia; marcarlos se comparte con el grupo. */
export function TourTasks({
  tasks,
  onToggle,
}: {
  tasks: (TourTask & { tourName?: string })[]
  onToggle?: (taskId: string, done: boolean) => void
}) {
  return (
    <ul className="grid gap-2">
      {tasks.map((task) => (
        <li key={task.id}>
          <label className="flex cursor-pointer items-start gap-2.5 text-[15px]">
            <Checkbox
              checked={Boolean(task.doneAt)}
              disabled={!onToggle}
              onCheckedChange={(checked) => onToggle?.(task.id, checked)}
              className="mt-0.5 size-[18px]"
            />
            <span className={cn(task.doneAt && "text-soft line-through")}>
              {task.tourName && <b className="font-bold">{task.tourName}: </b>}
              {task.text}
            </span>
          </label>
        </li>
      ))}
    </ul>
  )
}

/** Indicaciones de la agencia (una por línea) en viñetas, con enlaces activos. */
export function TourDirections({ text }: { text: string }) {
  return (
    <ul className="grid list-disc gap-1 pl-5 text-[15px] marker:text-orange">
      {text
        .split("\n")
        .filter((line) => line.trim())
        .map((line, i) => (
          <li key={i}>{linkify(line)}</li>
        ))}
    </ul>
  )
}

function linkify(line: string) {
  return line.split(/(https?:\/\/\S+)/).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noreferrer" className="font-semibold break-all text-orange-ink underline">
        {part.replace(/^https?:\/\/(www\.)?/, "").replace(/\/?\?.*$/, "")}
      </a>
    ) : (
      part
    )
  )
}
