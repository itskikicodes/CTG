import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { balanceStatus, formatCop } from "@/lib/format"
import type { Tour } from "@/lib/types"

/**
 * Estado del saldo con la agencia: pagado al 100%, pendiente (se paga en la
 * actividad) o ya pagado ese día. Con `onToggle` se puede marcar como pagado.
 */
export function BalanceStatus({
  tour,
  travelers,
  onToggle,
}: {
  tour: Tour
  travelers?: number
  onToggle?: (paid: boolean) => void
}) {
  const status = balanceStatus(tour)
  const amount = tour.balanceDue ?? 0

  if (status === "unknown") return <span className="text-soft">Por confirmar</span>
  if (status === "paid-full") return <Paid>Pagado al 100%</Paid>

  const perPerson =
    travelers && travelers > 1 && amount % travelers === 0
      ? `${formatCop(amount / travelers).replace("COP ", "")} por persona`
      : null

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <div>
        {status === "paid" ? (
          <Paid>Saldo pagado · {formatCop(amount)}</Paid>
        ) : (
          <>
            <b className="text-orange-ink">{formatCop(amount)}</b>{" "}
            <span className="text-soft">pendiente · se paga en la actividad</span>
          </>
        )}
        {perPerson && status === "pending" && <span className="block text-[13px] text-soft">{perPerson}</span>}
      </div>
      {onToggle && (
        <Button
          type="button"
          variant={status === "paid" ? "ghost" : "soft"}
          size="sm"
          className="min-h-9 px-3"
          onClick={() => onToggle(status !== "paid")}
        >
          {status === "paid" ? "Deshacer" : "Marcar pagado"}
        </Button>
      )}
    </div>
  )
}

function Paid({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-bold text-done">
      <Check aria-hidden="true" strokeWidth={3.5} className="size-3.5" />
      {children}
    </span>
  )
}
