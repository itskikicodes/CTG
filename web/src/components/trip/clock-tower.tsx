// Torre del Reloj de Cartagena (ilustración del diseño).
export function ClockTower({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="70 40 330 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <circle cx="290" cy="150" r="70" fill="#fff4e3" opacity=".85" />
      <circle cx="290" cy="150" r="92" fill="#fff4e3" opacity=".25" />
      <rect x="94" y="334" width="212" height="126" fill="#f6b94c" />
      <rect x="250" y="334" width="56" height="126" fill="#e8a13b" />
      <rect x="86" y="324" width="228" height="13" rx="2" fill="#fff2dc" />
      <path d="M171 460 V398 a29 29 0 0 1 58 0 V460Z" fill="#7a2f45" />
      <path d="M114 460 V418 a15 15 0 0 1 30 0 V460Z" fill="#7a2f45" />
      <path d="M256 460 V418 a15 15 0 0 1 30 0 V460Z" fill="#7a2f45" />
      <rect x="155" y="212" width="90" height="112" fill="#f6b94c" />
      <rect x="222" y="212" width="23" height="112" fill="#e8a13b" />
      <circle cx="200" cy="266" r="31" fill="#fff7ea" stroke="#7a2f45" strokeWidth="4" />
      <path d="M200 240v5M200 287v5M174 266h5M221 266h5" stroke="#7a2f45" strokeWidth="3" strokeLinecap="round" />
      <path d="M200 266 V247 M200 266 L214 272" stroke="#7a2f45" strokeWidth="4" strokeLinecap="round" />
      <rect x="146" y="201" width="108" height="13" rx="2" fill="#fff2dc" />
      <rect x="166" y="152" width="68" height="50" fill="#f6b94c" />
      <rect x="216" y="152" width="18" height="50" fill="#e8a13b" />
      <path d="M188 202 V176 a12 12 0 0 1 24 0 V202Z" fill="#7a2f45" />
      <rect x="158" y="143" width="84" height="11" rx="2" fill="#fff2dc" />
      <path d="M166 143 C170 112 186 96 200 92 C214 96 230 112 234 143Z" fill="#f2672e" />
      <path
        d="M200 92 V143 M184 104 C180 118 178 130 178 143 M216 104 C220 118 222 130 222 143"
        stroke="#c94f1e"
        strokeWidth="2"
        fill="none"
      />
      <line x1="200" y1="92" x2="200" y2="62" stroke="#7a2f45" strokeWidth="3" />
      <rect x="202" y="62" width="26" height="9" fill="#ffd34d" />
      <rect x="202" y="71" width="26" height="4.5" fill="#3b5bdb" />
      <rect x="202" y="75.5" width="26" height="4.5" fill="#e2384f" />
      <circle cx="200" cy="90" r="4" fill="#7a2f45" />
    </svg>
  )
}
