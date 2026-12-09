"use client"

import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { dayOfMonth, monthName, weekdayShort } from "@/lib/format"
import type { ItineraryDay, Tour } from "@/lib/types"
import { TourSection } from "./tour-section"

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error"

const SAVE_LABEL: Record<SaveState, string> = {
  idle: "Se comparte con el grupo",
  dirty: "Sin guardar",
  saving: "Guardando…",
  saved: "Guardado",
  error: "No se pudo guardar, intenta de nuevo",
}

export function DayDialog({
  day,
  tours,
  hasPrev,
  hasNext,
  onClose,
  onNavigate,
  onToggle,
  travelers,
  onToggleBalance,
  onToggleTask,
  onSaveObservation,
}: {
  day: ItineraryDay | null
  tours: Map<string, Tour>
  hasPrev: boolean
  hasNext: boolean
  onClose: () => void
  onNavigate: (step: -1 | 1) => void
  onToggle: (activityId: string, completed: boolean) => void
  travelers: number
  onToggleBalance: (tourId: string, paid: boolean) => void
  onToggleTask: (taskId: string, done: boolean) => void
  onSaveObservation: (text: string) => Promise<boolean>
}) {
  return (
    <Dialog open={day !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent variant="sheet" showCloseButton={false}>
        {day && (
          <DayDetail
            key={day.id}
            day={day}
            tours={tours}
            hasPrev={hasPrev}
            hasNext={hasNext}
            onNavigate={onNavigate}
            onToggle={onToggle}
            travelers={travelers}
            onToggleBalance={onToggleBalance}
            onToggleTask={onToggleTask}
            onSaveObservation={onSaveObservation}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function DayDetail({
  day,
  tours,
  hasPrev,
  hasNext,
  onNavigate,
  onToggle,
  travelers,
  onToggleBalance,
  onToggleTask,
  onSaveObservation,
}: {
  day: ItineraryDay
  tours: Map<string, Tour>
  hasPrev: boolean
  hasNext: boolean
  onNavigate: (step: -1 | 1) => void
  onToggle: (activityId: string, completed: boolean) => void
  travelers: number
  onToggleBalance: (tourId: string, paid: boolean) => void
  onToggleTask: (taskId: string, done: boolean) => void
  onSaveObservation: (text: string) => Promise<boolean>
}) {
  const [draft, setDraft] = useState(day.observation ?? "")
  const [saveState, setSaveState] = useState<SaveState>("idle")

  // Si otra persona guarda una observación y aquí no hay cambios sin guardar,
  // se muestra la nueva (ajuste de estado durante el render, sin effect).
  const [seenObservation, setSeenObservation] = useState(day.observation)
  if (day.observation !== seenObservation) {
    setSeenObservation(day.observation)
    if (saveState === "idle" || saveState === "saved") setDraft(day.observation ?? "")
  }

  const dayTours = day.activities
    .map((a) => (a.tourId ? tours.get(a.tourId) : undefined))
    .filter((t): t is Tour => Boolean(t))

  async function save() {
    setSaveState("saving")
    setSaveState((await onSaveObservation(draft)) ? "saved" : "error")
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if ((e.target as HTMLElement).tagName === "TEXTAREA") return
    if (e.key === "ArrowRight" && hasNext) onNavigate(1)
    if (e.key === "ArrowLeft" && hasPrev) onNavigate(-1)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col" onKeyDown={onKeyDown}>
      <div className="flex flex-none items-start gap-3.5 bg-linear-135 from-sky-1 to-sky-2 px-5 pt-[18px] pb-4">
        <span className={cn("font-soft text-[52px] font-extrabold", day.isRestDay ? "text-pink" : "text-orange")}>
          {dayOfMonth(day.dayDate)}
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-bold text-soft">
            {weekdayShort(day.dayDate)} · {monthName(day.dayDate)}
            {day.isRestDay && <Badge variant="rest">Descanso</Badge>}
          </div>
          <DialogTitle className="font-soft text-[26px] leading-[1.05] font-extrabold">
            {day.title ?? "Por definir"}
          </DialogTitle>
        </div>
        <DialogClose
          render={<Button variant="round" size="icon-touch" className="ml-auto" aria-label="Cerrar" />}
        >
          <X aria-hidden="true" />
        </DialogClose>
      </div>

      <div className="flex-1 overflow-auto px-5 pt-3.5 pb-[calc(22px+env(safe-area-inset-bottom,0px))]">
        <h4 className="mt-[18px] mb-1.5 font-sans text-[13px] font-bold tracking-normal text-soft">Horario del día</h4>
        <ul className="ml-[7px] border-l-2 border-line">
          {day.activities.map((a) => {
            const isTour = Boolean(a.tourId)
            const done = Boolean(a.completedAt)
            return (
              <li key={a.id} className="relative grid grid-cols-[76px_minmax(0,1fr)] gap-2 pt-1 pb-2 pl-5">
                <Checkbox
                  variant="dot"
                  emphasis={isTour}
                  checked={done}
                  onCheckedChange={(checked) => onToggle(a.id, checked)}
                  aria-label={`Marcar como hecho: ${a.description}`}
                  title="Marcar como hecho"
                  className="absolute top-[-1px] left-[-17px]"
                />
                <span className="text-sm font-semibold whitespace-nowrap text-soft">{a.timeLabel}</span>
                <span className={cn(isTour && "font-extrabold", done && "text-soft")}>{a.description}</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-1 text-[13px] text-soft">Toca el punto de una actividad para marcarla como hecha.</p>

        {dayTours.map((tour) => (
          <TourSection
            key={tour.id}
            tour={tour}
            travelers={travelers}
            onToggleBalance={(paid) => onToggleBalance(tour.id, paid)}
            onToggleTask={onToggleTask}
          />
        ))}

        {day.notes.length > 0 && (
          <>
            <h4 className="mt-[18px] mb-1.5 font-sans text-[13px] font-bold tracking-normal text-soft">Notas</h4>
            <ul className="list-disc pl-[18px] text-[15px]">
              {day.notes.map((note) => (
                <li key={note.id}>{note.text}</li>
              ))}
            </ul>
          </>
        )}

        <div>
          <h4 className="mt-[18px] mb-1.5 font-sans text-[13px] font-bold tracking-normal text-soft">
            <label htmlFor={`obs-${day.id}`}>Observaciones</label>
          </h4>
          <Textarea
            id={`obs-${day.id}`}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              setSaveState("dirty")
            }}
            placeholder="Algo que recordar de este día…"
            className="min-h-24 resize-y rounded-[14px] border-line bg-background px-3 py-2.5 text-base leading-normal md:text-base"
          />
          <div className="mt-2 flex items-center justify-between gap-2.5 text-[13px] text-soft">
            <span aria-live="polite">{SAVE_LABEL[saveState]}</span>
            <Button variant="ink" size="touch" onClick={save} disabled={saveState === "saving"}>
              Guardar
            </Button>
          </div>
        </div>

        <div className="mt-[22px] flex justify-between gap-2.5">
          <Button variant="soft" size="touch" className="flex-1" disabled={!hasPrev} onClick={() => onNavigate(-1)}>
            <ChevronLeft aria-hidden="true" /> Día anterior
          </Button>
          <Button variant="soft" size="touch" className="flex-1" disabled={!hasNext} onClick={() => onNavigate(1)}>
            Día siguiente <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  )
}
