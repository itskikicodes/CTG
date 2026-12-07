"use client"

import { Button } from "@/components/ui/button"

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-5xl font-extrabold">No pudimos cargar el viaje</h1>
      <p className="max-w-md text-soft">La API no respondió. Inténtalo de nuevo en un momento.</p>
      <Button variant="ink" size="touch" onClick={reset}>
        Reintentar
      </Button>
    </main>
  )
}
