import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-5xl font-extrabold">Viaje no encontrado</h1>
      <p className="max-w-md text-soft">Revisa el enlace: no hay ningún itinerario con ese nombre.</p>
      <Link href="/" className={buttonVariants({ variant: "ink", size: "touch" })}>
        Volver al inicio
      </Link>
    </main>
  )
}
