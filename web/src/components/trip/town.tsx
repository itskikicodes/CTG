// Fila de casas coloniales con balcones y buganvillas (ilustración del diseño).
// Se genera en el servidor con el mismo patrón determinista del original.

const HOUSES: [color: string, width: number][] = [
  ["#ffb08a", 110],
  ["#ffd27a", 130],
  ["#f7a7b8", 100],
  ["#ff9b6b", 120],
  ["#fbc7a4", 95],
  ["#f28aa3", 125],
  ["#ffc48a", 105],
]

function buildTown() {
  const houses: { x: number; y: number; w: number; h: number; color: string; flowers: boolean; doors: number[] }[] = []
  let x = 20
  for (let k = 0; x < 1600; k++) {
    const [color, w] = HOUSES[k % HOUSES.length]
    const h = 80 + ((k * 37) % 50)
    houses.push({
      x,
      y: 290 - h,
      w,
      h,
      color,
      flowers: k % 2 === 0,
      doors: Array.from({ length: Math.floor(w / 45) }, (_, c) => 12 + c * 45),
    })
    x += w + 4
  }
  return houses
}

const TOWN = buildTown()

export function Town({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <g id="balcon">
          <rect width="34" height="5" fill="#7a2f45" />
          <rect y="5" width="34" height="14" fill="none" stroke="#7a2f45" strokeWidth="2" />
          <path d="M6 5v14M14 5v14M20 5v14M28 5v14" stroke="#7a2f45" strokeWidth="1.5" />
        </g>
        <g id="flor" fill="#e2457c">
          <circle r="5" />
          <circle cx="7" cy="3" r="4" />
          <circle cx="-6" cy="4" r="4" />
          <circle cx="2" cy="-5" r="3.5" />
        </g>
      </defs>
      <path d="M0 190 Q400 160 800 185 T1600 180 V300 H0Z" fill="#f7a7b8" opacity=".55" />
      {TOWN.map((house) => (
        <g key={house.x} transform={`translate(${house.x},${house.y})`}>
          <rect width={house.w} height={house.h} fill={house.color} />
          <rect width={house.w} height="7" fill="#7a2f45" opacity=".55" />
          {house.doors.map((cx) => (
            <g key={cx}>
              <rect x={cx} y="22" width="22" height={house.h - 34} rx="11" fill="#7a2f45" opacity=".75" />
              <use href="#balcon" x={cx - 6} y={house.h / 2 - 6} />
            </g>
          ))}
          {house.flowers && (
            <>
              <use href="#flor" x={house.w - 14} y="18" />
              <use href="#flor" x={house.w - 30} y="26" />
            </>
          )}
        </g>
      ))}
      <path d="M0 290 H1600 V300 H0Z" fill="#7a2f45" opacity=".55" />
      <g fill="var(--leaf)" opacity=".85">
        <path d="M-20 300 C40 220 90 170 170 140 C120 180 90 230 60 300Z" />
        <path d="M-20 260 C30 200 70 175 140 165 C90 195 50 230 20 280Z" opacity=".7" />
        <path d="M1620 300 C1560 230 1510 185 1430 160 C1480 200 1510 240 1540 300Z" />
        <path d="M1620 250 C1570 205 1520 185 1460 182 C1510 210 1550 235 1570 270Z" opacity=".7" />
      </g>
    </svg>
  )
}
