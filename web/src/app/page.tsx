import { redirect } from "next/navigation"

const DEFAULT_TRIP = process.env.DEFAULT_TRIP_SLUG ?? "cartagena-2026"

export default function Home() {
  redirect(`/viajes/${DEFAULT_TRIP}`)
}
