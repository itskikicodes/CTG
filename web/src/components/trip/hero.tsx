import { tripSubtitle } from "@/lib/format"
import type { Trip } from "@/lib/types"
import { ClockTower } from "./clock-tower"
import { Town } from "./town"

/** Postal del Caribe: fachadas al atardecer con la Torre del Reloj delante. */
export function Hero({ trip }: { trip: Trip }) {
  return (
    <header className="relative -mt-[env(safe-area-inset-top,0px)] min-h-[clamp(430px,42vw,540px)] overflow-hidden bg-linear-to-b from-sky-1 to-sky-2 pt-[calc(env(safe-area-inset-top,0px)+clamp(28px,5vw,56px))]">
      <div className="wrap relative z-1">
        <h1 className="max-w-[11ch] text-[clamp(40px,7vw,68px)] font-extrabold">{trip.title}</h1>
        <p className="mt-2.5 text-[17px] font-semibold text-soft">{tripSubtitle(trip)}</p>
      </div>
      <Town className="absolute inset-x-0 bottom-0 h-[clamp(150px,20vw,240px)] w-full" />
      <ClockTower className="absolute right-[max(5vw,12px)] bottom-0 h-[clamp(240px,31vw,410px)] w-auto min-[900px]:right-auto min-[900px]:left-[56%]" />
    </header>
  )
}
