import { Mata, Mulut, Pipi } from './Wajah'

export const Matahari = ({ className = '' }: { className?: string }) => (
  <svg className={`tokoh ${className}`} viewBox="-6 -6 112 112" aria-hidden="true">
    <g className="sinar" fill="#ffd257">
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x="45" y="-4" width="10" height="20" rx="5" transform={`rotate(${i * 36} 50 50)`} />)}
    </g>
    <circle cx="50" cy="50" r="31" fill="#f7b718" />
    <Mata raut="biasa" y={46} jarak={11} r={4.5} /><Pipi y={56} jarak={18} /><Mulut raut="biasa" y={55} />
  </svg>
)

export const Bulan = ({ className = '' }: { className?: string }) => (
  <svg className={`tokoh ${className}`} viewBox="0 0 100 100" aria-hidden="true">
    <path d="M62 6A46 46 0 1 0 94 68 36 36 0 0 1 62 6z" fill="#f7b718" />
    <path className="garis-wajah" stroke="#1b2a63" d="M22 52q5 6 10 0M42 60q5 6 10 0M31 70q6 6 11 3" />
    <path d="m80 18 4 9 10 1-8 6 3 10-9-5-9 5 3-10-8-6 10-1z" fill="#ffd257" />
  </svg>
)

export const Awan = ({ className = '', berwajah = false }: { className?: string; berwajah?: boolean }) => (
  <svg className={`tokoh ${className}`} viewBox="0 0 120 70" aria-hidden="true">
    <path d="M26 66a21 21 0 0 1-3-42 28 28 0 0 1 52-9 22 22 0 0 1 27 17 18 18 0 0 1-6 34z" fill="#fff" />
    {berwajah && <g transform="translate(9 -7)"><Mata raut="simak" y={46} jarak={12} r={4.5} /><Pipi y={54} jarak={19} /><Mulut raut="biasa" y={55} l={4} /></g>}
  </svg>
)

/** Halaman di bawah pohon: bukit, masjid, dan bunga. */
export const Halaman = ({ className = '', masjid = true }: { className?: string; masjid?: boolean }) => (
  <svg className={className} viewBox="0 0 600 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path d="M-1600 150V96H-600Q-300 40 0 92q170-62 330-14 150-46 270 2 300-40 600 20h1000v50z" fill="#a3dbb0" />
    {masjid && <g transform="translate(404 8)">
      <path d="M12 82V26l7-12 7 12v56zM104 82V26l7-12 7 12v56z" fill="#fff" /><path d="M10 34h18v6H10zM102 34h18v6h-18z" fill="#f7b718" />
      <path d="M30 82V52h70v30z" fill="#fff" /><path d="M36 52q0-22 29-34 29 12 29 34z" fill="#2f9e68" />
      <path d="M65 18v-7" stroke="#f7b718" strokeWidth="3" /><path d="M68 2a6 6 0 1 0 3 9 5 5 0 0 1-3-9z" fill="#f7b718" />
      <path d="M57 82V68a8 8 0 0 1 16 0v14zM38 74v-8a5 5 0 0 1 10 0v8zM82 74v-8a5 5 0 0 1 10 0v8z" fill="#31458f" />
    </g>}
    <path d="M-1600 150v-28H-600Q-200 84 90 118t510-8q300-30 600 14h1000v26z" fill="#7cc68f" />
    {[[40, 128, '#fff'], [118, 136, '#f7b718'], [250, 130, '#f3a3b6'], [360, 126, '#fff'], [470, 134, '#f3a3b6'], [560, 128, '#f7b718']].map(([x, y, w]) => (
      <g key={x} transform={`translate(${x} ${y})`} fill={String(w)}><circle cy="-5" r="4" /><circle cx="5" cy="-1" r="4" /><circle cx="3" cy="5" r="4" /><circle cx="-3" cy="5" r="4" /><circle cx="-5" cy="-1" r="4" /><circle r="3" fill="#c9671a" /></g>
    ))}
  </svg>
)
