import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { cache } from "react"
import { Hero } from "@/components/trip/hero"
import { ItineraryBoard } from "@/components/trip/itinerary-board"
import { Legend } from "@/components/trip/legend"
import { SiteFooter } from "@/components/trip/site-footer"
import { TripFacts } from "@/components/trip/trip-facts"
import { getTrip } from "@/lib/api"
import { tripSubtitle } from "@/lib/format"
import type { Agency } from "@/lib/types"

// Una sola petición por render aunque la usen generateMetadata y la página.
const loadTrip = cache(async (slug: string) => {
  await connection() // siempre datos frescos
  return getTrip(slug)
})

export async function generateMetadata({ params }: PageProps<"/viajes/[slug]">): Promise<Metadata> {
  const trip = await loadTrip((await params).slug)
  if (!trip) return { title: "Viaje no encontrado" }
  return { title: `Viaje a ${trip.title}`, description: tripSubtitle(trip) }
}

export default async function TripPage({ params }: PageProps<"/viajes/[slug]">) {
  const trip = await loadTrip((await params).slug)
  if (!trip) notFound()

  // Agencias del viaje para la leyenda, en el orden en que aparecen sus tours.
  const tourById = new Map(trip.tours.map((t) => [t.id, t]))
  const agencies = [
    ...new Map(
      trip.days
        .flatMap((d) => d.activities)
        .flatMap((a) => {
          const agency = a.tourId ? tourById.get(a.tourId)?.agency : null
          return agency ? [[agency.id, agency] as [string, Agency]] : []
        })
    ).values(),
  ]

  return (
    <>
      <Hero trip={trip} />
      <TripFacts facts={trip.facts} />
      <main className="wrap pt-[26px] pb-10">
        <ItineraryBoard trip={trip} legend={<Legend agencies={agencies} />} />
      </main>
      <SiteFooter paymentNote={trip.paymentNote} />
    </>
  )
}
