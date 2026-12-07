export function SiteFooter({ paymentNote }: { paymentNote: string | null }) {
  return (
    <footer className="border-t border-line pt-6 pb-10 text-[13px] text-soft">
      <div className="wrap">
        Toca un día para ver horarios, puntos de encuentro y pagos, marcar lo que ya hicieron y dejar
        observaciones.{paymentNote ? ` ${paymentNote}` : ""}
      </div>
    </footer>
  )
}
