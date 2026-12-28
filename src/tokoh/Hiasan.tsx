import type { CSSProperties, ReactNode } from 'react'
import { useSentuh, type Bunyi } from '../sentuh'
import { KepalaHewan, type NamaHewan } from './Hewan'

/** Hiasan yang melompat kalau disentuh. Hanya untuk kesenangan, jadi tidak dibacakan pembaca layar. */
export function Sentuh({ className = '', gaya, bunyi, children }: { className?: string; gaya?: CSSProperties; bunyi?: Bunyi; children: ReactNode }) {
  const { ke, ...sentuh } = useSentuh(bunyi)
  return (
    <span className={`hias sentuh ${className}`} style={gaya} aria-hidden="true" {...sentuh}>
      <span key={ke} className={ke ? 'lompat' : undefined}>{children}</span>
    </span>
  )
}

export const Pelangi = ({ className = '' }: { className?: string }) => (
  <svg className={`pelangi ${className}`} viewBox="0 0 300 150" aria-hidden="true" fill="none" strokeWidth="11">
    {['#f58a9b', '#fbb36b', '#fde07f', '#a5dfa8', '#92cdf3', '#bda9ee'].map((w, i) => <path key={w} stroke={w} d={`M${10 + i * 11} 150a${140 - i * 11} ${140 - i * 11} 0 0 1 ${280 - i * 22} 0`} />)}
  </svg>
)

/** Pengganti pelangi di malam hari. */
export const Bintang = ({ className = '' }: { className?: string }) => (
  <svg className={`bintang-malam ${className}`} viewBox="0 0 300 110" aria-hidden="true" fill="#fff6c4" stroke="#f3cf4e" strokeWidth="1.5" strokeLinejoin="round">
    {[[88, 22, 0.9], [122, 58, 0.6], [150, 18, 1.2], [186, 48, 0.8], [206, 14, 0.6], [108, 88, 0.7], [160, 84, 1], [214, 84, 0.7], [62, 60, 0.6]].map(([x, y, s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="m0-11 3 7 7.600.6-5.800 5 1.800 7.400L0 5l-6.600 4 1.800-7.400-5.800-5L-3-4z" /></g>
    ))}
  </svg>
)

/** Balon udara, penumpangnya salah satu teman. */
export const BalonUdara = ({ siapa }: { siapa: NamaHewan }) => (
  <svg viewBox="0 0 120 176" aria-hidden="true">
    <path d="M38 104 46 136M82 104l-8 32" stroke="#8a5f35" strokeWidth="2.5" />
    <path d="M60 4C26 4 6 28 6 56c0 24 18 38 32 50h44c14-12 32-26 32-50C114 28 94 4 60 4z" fill="#f26d8d" />
    <path d="M60 4C42 4 30 28 30 56c0 24 8 38 14 50h32c6-12 14-26 14-50C90 28 78 4 60 4z" fill="#ffd257" />
    <path d="M60 4c-8 0-13 24-13 52 0 24 3 38 6 50h14c3-12 6-26 6-50C73 28 68 4 60 4z" fill="#5fc3d8" />
    <path d="M8 66q13 12 26 0 13 12 26 0 13 12 26 0 13 12 26 0" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
    <g transform="translate(37 96) scale(.46)"><KepalaHewan siapa={siapa} raut="senang" /></g>
    <path d="M40 136h40l-4 30q-1 6-7 6H51q-6 0-7-6z" fill="#c98a4b" /><path d="M41 146h38M43 157h34" stroke="#a56a32" strokeWidth="3" /><rect x="36" y="131" width="48" height="9" rx="4.5" fill="#8a5f35" />
  </svg>
)

export const Layangan = () => (
  <svg viewBox="0 0 80 110" aria-hidden="true">
    <path d="M40 66q14 12 2 22t4 20" stroke="#31458f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="m34 80 8 5 3-9zM52 96l-9-2 2 9z" fill="#f26d8d" />
    <path d="M40 2 72 32 40 68 8 32z" fill="#7a5bd0" /><path d="M40 2v66L8 32z" fill="#5fc3d8" /><path d="M40 2 72 32H8z" fill="#ffd257" /><path d="M40 2v30H8z" fill="#f26d8d" />
    <circle cx="33" cy="33" r="2.8" fill="#1b2a63" /><circle cx="47" cy="33" r="2.8" fill="#1b2a63" /><path d="M35 40q5 5 10 0" stroke="#1b2a63" strokeWidth="2.4" strokeLinecap="round" fill="none" />
  </svg>
)

export const Kupu = ({ warna = '#f26d8d' }: { warna?: string }) => (
  <svg className="kepak" viewBox="0 0 60 50" aria-hidden="true">
    <g><path d="M30 26C24 4 4 2 4 15c0 9 12 13 26 11zM30 26C18 28 8 34 12 42c4 7 15 0 18-16z" fill={warna} /><circle cx="14" cy="14" r="4" fill="#fff" opacity="0.8" /></g>
    <g><path d="M30 26C36 4 56 2 56 15c0 9-12 13-26 11zM30 26c12 2 22 8 18 16-4 7-15 0-18-16z" fill={warna} /><circle cx="46" cy="14" r="4" fill="#fff" opacity="0.8" /></g>
    <path d="M30 14v24" stroke="#1b2a63" strokeWidth="5" strokeLinecap="round" /><path d="M29 12q-2-7-7-8M31 12q2-7 7-8" stroke="#1b2a63" strokeWidth="2" strokeLinecap="round" fill="none" />
  </svg>
)

export const Lebah = () => (
  <svg viewBox="0 0 60 48" aria-hidden="true">
    <g><ellipse cx="27" cy="13" rx="9" ry="12" fill="#fff" opacity="0.9" transform="rotate(-16 27 13)" /></g><g><ellipse cx="40" cy="14" rx="8" ry="11" fill="#fff" opacity="0.9" transform="rotate(20 40 14)" /></g>
    <ellipse cx="33" cy="30" rx="21" ry="15" fill="#f7b718" /><path d="M32 15.200v29.600M43 18v24" stroke="#4a2f1d" strokeWidth="6" />
    <circle cx="18" cy="27" r="2.8" fill="#1b2a63" /><path d="M15 34q4 4 8 1" stroke="#1b2a63" strokeWidth="2.2" strokeLinecap="round" fill="none" /><circle cx="24" cy="33" r="2.600" fill="#f26d8d" opacity="0.6" />
  </svg>
)

/** Balon pesta untuk layar selesai. */
export const Balon = ({ warna }: { warna: string }) => (
  <svg viewBox="0 0 50 110" aria-hidden="true">
    <path d="M25 58q-10 14 0 26t0 25" stroke="#31458f" strokeWidth="2" fill="none" /><path d="m25 54 6 8H19z" fill={warna} /><ellipse cx="25" cy="29" rx="21" ry="26" fill={warna} /><path d="M14 20q2-8 9-10" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" fill="none" opacity="0.75" />
  </svg>
)

const HANTARAN = [
  // Lentera
  <><path d="M0 0v9" stroke="#8a5f35" strokeWidth="2" /><path d="M-5 13 0 8l5 5z" fill="#c98a06" /><path d="M-7 13H7l3 9-4 11H-6l-4-11z" fill="#f26d8d" /><path d="M-3 13h6l1.500 9L2.500 33h-5L-4.500 22z" fill="#ffd257" /><path d="M-6 33H6v3H-6z" fill="#c98a06" /></>,
  // Bintang berwajah
  <><path d="M0 0v8" stroke="#8a5f35" strokeWidth="2" /><path d="m0 7 4.700 8.600 9.700 1.800-6.800 7.100 1.300 9.700L0 30l-8.900 4.200 1.300-9.700-6.800-7.100 9.700-1.800z" fill="#ffc93c" stroke="#ffc93c" strokeWidth="2.500" strokeLinejoin="round" /><circle cx="-3.400" cy="20" r="1.500" fill="#1b2a63" /><circle cx="3.400" cy="20" r="1.500" fill="#1b2a63" /><path d="M-2.300 23q2.300 2.500 4.600 0" stroke="#1b2a63" strokeWidth="1.400" strokeLinecap="round" fill="none" /></>,
  // Ketupat
  <><path d="M0 0v8" stroke="#8a5f35" strokeWidth="2" /><path d="M0 7 13 20 0 33-13 20z" fill="#6cc488" /><path d="M0 7l6.500 6.500-13 13L-13 20zM6.500 26.500 0 33l-6.500-6.500 13-13L13 20z" fill="#2f9e68" opacity="0.55" /><path d="M0 33v8M0 33l-5 7M0 33l5 7" stroke="#2f9e68" strokeWidth="2" strokeLinecap="round" /></>,
  // Bulan sabit
  <><path d="M0 0v8" stroke="#8a5f35" strokeWidth="2" /><path d="M4 8A13 13 0 1 0 12 28 10.500 10.500 0 0 1 4 8z" fill="#9c88dd" /><circle cx="-6" cy="20" r="1.400" fill="#1b2a63" /><path d="M-6.500 25q3 2.500 5 .5" stroke="#1b2a63" strokeWidth="1.400" strokeLinecap="round" fill="none" /></>,
]
const BENDERA = ['#f26d8d', '#ffc93c', '#5fc3d8', '#6cc488', '#9c88dd', '#f5a05c']

/** Bendera hias di dahan. Talinya turun di antara dua sarang, tempat yang memang kosong. */
export const Umbai = ({ ke, hantaran }: { ke: number; hantaran: boolean }) => (
  <svg className="umbai" viewBox="0 0 120 60" aria-hidden="true">
    <path d="M0 17Q32 17 60 0 88 17 120 17" stroke="#fff" strokeWidth="2.500" fill="none" />
    {[[13, 16, 4], [30, 12.500, 16], [46, 6.500, 24], [74, 6.500, -24], [90, 12.500, -16], [107, 16, -4]].map(([x, y, r], i) => (
      <path key={x} d="M-6 0H6L0 12z" fill={BENDERA[(i + ke) % 6]} transform={`translate(${x} ${y}) rotate(${-r})`} />
    ))}
    {hantaran && <g transform="translate(0 16)">{HANTARAN[ke % HANTARAN.length]}</g>}
  </svg>
)

const Bunga = ({ x, y, w, s = 1 }: { x: number; y: number; w: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0v16M0 12q-7-1-8-7 7 0 8 7" stroke="#2f9e68" strokeWidth="2.600" fill="#2f9e68" strokeLinecap="round" />
    {[0, 72, 144, 216, 288].map((r) => <circle key={r} cy="-6" r="4.800" fill={w} transform={`rotate(${r})`} />)}<circle r="3.800" fill="#fff3c2" />
  </g>
)
const Jamur = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-6 0h12l2 15H-8z" fill="#fff3dc" /><path d="M-16 1C-16-20 16-20 16 1z" fill="#e0476d" /><circle cx="-7" cy="-6" r="3" fill="#fff" /><circle cx="5" cy="-9" r="3.600" fill="#fff" /><circle cx="10" cy="-2" r="2" fill="#fff" />
    <circle cx="-3" cy="6" r="1.300" fill="#1b2a63" /><circle cx="3" cy="6" r="1.300" fill="#1b2a63" />
  </g>
)

/** Bunga, jamur, siput, dan kepik di tepi atas padang rumput. */
export const TepiPadang = () => (
  <svg className="tepi-padang" viewBox="0 0 360 40" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g id="petak-tepi">
    <Bunga x={112} y={22} w="#f26d8d" s={0.9} /><Bunga x={134} y={26} w="#fff" s={0.75} /><Jamur x={330} y={25} /><Jamur x={350} y={30} s={0.65} /><Bunga x={12} y={24} w="#9c88dd" s={0.9} />
    <Bunga x={300} y={25} w="#ffc93c" s={0.85} />
    <g transform="translate(212 24)"><path d="M-20 14q-2-12 6-13 6 0 6 8h22q8 1 8 5z" fill="#f3cf9a" /><path d="M-15 2-19-7M-11 1l1-9" stroke="#f3cf9a" strokeWidth="2.400" strokeLinecap="round" /><circle cx="5" cy="0" r="12" fill="#f5a05c" /><path d="M5 0q4-3 5 2t-7 5-9-8 12-9" stroke="#b5601f" strokeWidth="2.600" fill="none" strokeLinecap="round" /><circle cx="-16" cy="6" r="1.500" fill="#1b2a63" /></g>
    <g transform="translate(262 31)"><path d="M-10 6a10 10 0 0 1 20 0z" fill="#e0476d" /><path d="M0-4V6" stroke="#1b2a63" strokeWidth="1.800" /><circle cx="-5" cy="1" r="1.800" fill="#1b2a63" /><circle cx="5" cy="1" r="1.800" fill="#1b2a63" /><circle cx="-11" cy="3" r="4" fill="#1b2a63" /></g>
    </g>
    {[-1080, -720, -360, 360, 720, 1080].map((x) => <use key={x} href="#petak-tepi" x={x} />)}
  </svg>
)
