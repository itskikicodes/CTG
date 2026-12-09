import { LoadingScene } from "@/components/trip/loading-scene"

export default function Loading() {
  return (
    <main
      aria-busy="true"
      className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-linear-to-b from-sky-1 to-sky-2 px-6 text-center"
    >
      <LoadingScene />
      <p role="status" className="font-soft text-2xl font-extrabold text-ink">
        Preparando el viaje
        <span aria-hidden="true">
          {[0, 0.2, 0.4].map((delay) => (
            <span
              key={delay}
              className="animate-[ctg-dot_1.4s_ease-in-out_infinite] motion-reduce:animate-none"
              style={{ animationDelay: `${delay}s` }}
            >
              .
            </span>
          ))}
        </span>
      </p>
      <p className="-mt-3 text-sm font-semibold text-soft">Cartagena de Indias</p>
    </main>
  )
}
