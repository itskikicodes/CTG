import { cn } from "@/lib/utils"

const box = { transformBox: "fill-box", transformOrigin: "center" } as const

/** Un alcatraz: dos arcos que aletean mientras planea. */
function Bird({ x, y, scale = 1, delay = 0 }: { x: number; y: number; scale?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g
        className="animate-[ctg-glide_5s_ease-in-out_infinite] motion-reduce:animate-none"
        style={{ ...box, animationDelay: `${delay}s` }}
      >
        <path
          d="M0 6 Q5 0 10 6 Q15 0 20 6"
          className="animate-[ctg-flap_1.1s_ease-in-out_infinite] fill-none stroke-ink motion-reduce:animate-none"
          style={{ ...box, animationDelay: `${delay}s` }}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  )
}

/** Fila de olas que se desplaza en bucle (cada ola mide 24 px). */
function Waves({ y, className, duration }: { y: number; className: string; duration: number }) {
  const d = `M-24 ${y} ` + Array.from({ length: 14 }, () => "q6 -4 12 0 t12 0").join(" ")
  return (
    <path
      d={d}
      className={cn("fill-none motion-reduce:animate-none", className)}
      style={{ animation: `ctg-waves ${duration}s linear infinite` }}
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  )
}

/**
 * Atardecer minimalista sobre el mar Caribe: el sol se pone, las olas corren y
 * dos alcatraces planean. Con "reducir movimiento" la escena queda quieta.
 */
export function LoadingScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className={cn("size-48", className)}>
      <defs>
        <clipPath id="ctg-medallion">
          <circle cx="80" cy="80" r="74" />
        </clipPath>
        <linearGradient id="ctg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sky-1)" />
          <stop offset="1" stopColor="var(--sky-2)" />
        </linearGradient>
      </defs>
      <g clipPath="url(#ctg-medallion)">
        <rect width="160" height="110" fill="url(#ctg-sky)" />
        {/* Sol con halo que respira */}
        <circle
          cx="96"
          cy="104"
          r="34"
          className="animate-[ctg-halo_3.2s_ease-in-out_infinite] fill-orange motion-reduce:animate-none"
          style={box}
        />
        <circle cx="96" cy="104" r="24" className="fill-orange" />
        {/* Torre del Reloj en el horizonte */}
        <path
          d="M30 104 V92 H36 V80 H38 V74 Q41 68 44 74 V80 H46 V92 H52 V104 Z"
          className="fill-ink opacity-25"
        />
        {/* Mar */}
        <rect y="104" width="160" height="56" className="fill-pink-tint" />
        <Waves y={112} duration={2.6} className="stroke-pink" />
        <Waves y={124} duration={3.4} className="stroke-orange opacity-70" />
        <Waves y={136} duration={4.2} className="stroke-pink opacity-50" />
        <Bird x={40} y={44} scale={1.5} />
        <Bird x={84} y={30} scale={1.05} delay={-1.4} />
      </g>
      <circle cx="80" cy="80" r="74" className="fill-none stroke-line" strokeWidth={3} />
    </svg>
  )
}
