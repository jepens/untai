import type { CSSProperties } from 'react'
import { warnaBulu, type Anak, type Bulu } from '../game/anak'
import { Manyar } from '../komponen/Manyar'
import { Mata, Mulut, Pipi, type Raut } from './Wajah'

export type Gaya = 'berdiri' | 'melambai' | 'bersorak'
type Props = { raut?: Raut; gaya?: Gaya; className?: string; /** Tanpa bulu: warna milik anak yang aktif. */ bulu?: Bulu; kepala?: boolean }

const KULIT = '#eab389'
const SEPATU = '#6b4a2b'

function Lengan({ gaya, warna, y = 96 }: { gaya: Gaya; warna: string; y?: number }) {
  const lengan = (sisi: 1 | -1, naik: boolean) => {
    const [bx, by, ux, uy] = naik ? [35, -4, 41, -22] : [27, 7, 26, 17]
    return (
      <>
        <path d={`M${50 + 16 * sisi} ${y}Q${50 + bx * sisi} ${y + by} ${50 + ux * sisi} ${y + uy}`} stroke={warna} strokeWidth="11" strokeLinecap="round" fill="none" />
        <circle cx={50 + ux * sisi} cy={y + uy} r="5.5" fill={KULIT} />
      </>
    )
  }
  return (
    <>
      <g>{lengan(-1, gaya === 'bersorak')}</g>
      <g className={gaya === 'melambai' ? 'lambai' : undefined}>{lengan(1, gaya !== 'berdiri')}</g>
    </>
  )
}

/** Kotak gambar: seluruh badan, atau kepalanya saja untuk tempat yang sempit. */
const kotak = (kepala: boolean | undefined) => (kepala ? '6 2 88 90' : '0 0 100 134')

export function Putri({ raut = 'biasa', gaya = 'berdiri', className = '', bulu, kepala }: Props) {
  return (
    <svg className={`tokoh orang ${kepala ? 'kepala' : ''} ${className}`} style={bulu && (warnaBulu(bulu) as CSSProperties)} viewBox={kotak(kepala)} aria-hidden="true">
      <ellipse cx="41" cy="128" rx="9" ry="5" fill={SEPATU} /><ellipse cx="59" cy="128" rx="9" ry="5" fill={SEPATU} />
      <path d="M36 88h28q9 20 11 38-25 6-50 0 2-18 11-38z" fill="var(--badan)" />
      <Lengan gaya={gaya} warna="var(--badan)" />
      <path d="M50 6C20 6 11 32 15 56c2 16 1 26 9 34 14 10 38 10 52 0 8-8 7-18 9-34C89 32 80 6 50 6z" fill="var(--kepala)" />
      <path d="M26 84q24 14 48 0" stroke="#1b2a63" strokeOpacity="0.16" strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="50" cy="49" rx="26" ry="25" fill={KULIT} />
      <path d="M25 43q25-20 50 0-3-19-25-19T25 43z" fill="var(--kepala)" /><path d="M25 43q25-20 50 0-3-19-25-19T25 43z" fill="#1b2a63" fillOpacity="0.2" />
      <Mata raut={raut} y={49} jarak={11.5} r={4.8} />
      <Pipi y={58} jarak={17} />
      <Mulut raut={raut} y={59} l={4.5} />
    </svg>
  )
}

export function Putra({ raut = 'biasa', gaya = 'berdiri', className = '', bulu, kepala }: Props) {
  return (
    <svg className={`tokoh orang ${kepala ? 'kepala' : ''} ${className}`} style={bulu && (warnaBulu(bulu) as CSSProperties)} viewBox={kotak(kepala)} aria-hidden="true">
      <ellipse cx="41" cy="128" rx="9" ry="5" fill={SEPATU} /><ellipse cx="59" cy="128" rx="9" ry="5" fill={SEPATU} />
      <path d="M33 104h34l5 22q-22 5-44 0z" fill="#31458f" />
      <path d="M31 114h39M43 104l-2 23M58 104l2 23" stroke="#cfe3f7" strokeOpacity="0.55" strokeWidth="2.5" />
      <path d="M35 80h30q7 12 6 28-21 5-42 0-1-16 6-28z" fill="var(--badan)" />
      <Lengan gaya={gaya} warna="var(--badan)" y={92} />
      <path d="M50 82v18" stroke="#1b2a63" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="54" r="6" fill={KULIT} /><circle cx="80" cy="54" r="6" fill={KULIT} />
      <path d="M21 50q-1-20 10-26h38q11 6 10 26z" fill="#33253a" />
      <ellipse cx="50" cy="55" rx="29" ry="27" fill={KULIT} />
      <path d="M21 42q-1-34 29-34t29 34q-29-12-58 0z" fill="var(--kepala)" />
      <path d="M21 42q29-12 58 0l-.5-7q-28.5-12-57 0z" fill="#1b2a63" fillOpacity="0.2" />
      <Mata raut={raut} y={55} jarak={12.5} r={4.8} />
      <Pipi y={64} jarak={19} />
      <Mulut raut={raut} y={65} l={4.5} />
    </svg>
  )
}

/** Orang tua digambar lebih tinggi dari anaknya. Warnanya tetap, supaya tidak tertukar dengan anak. */
export function Bunda({ raut = 'biasa', gaya = 'berdiri', className = '' }: Omit<Props, 'bulu' | 'kepala'>) {
  return (
    <svg className={`tokoh orang ${className}`} viewBox="0 0 100 166" aria-hidden="true">
      <ellipse cx="40" cy="160" rx="9" ry="5" fill={SEPATU} /><ellipse cx="60" cy="160" rx="9" ry="5" fill={SEPATU} />
      <path d="M34 84h32q13 36 14 73-30 7-60 0 1-37 14-73z" fill="#31458f" />
      <Lengan gaya={gaya} warna="#31458f" y={104} />
      <path d="M50 6C22 6 13 30 17 52c2 18-4 36 3 48 16 14 44 14 60 0 7-12 1-30 3-48C87 30 78 6 50 6z" fill="#c92f55" />
      <path d="M24 82q26 18 52 0M30 94q20 12 40 2" stroke="#8d1737" strokeOpacity="0.5" strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="50" cy="46" rx="25" ry="25" fill={KULIT} />
      <path d="M26 40q24-20 48 0-3-18-24-18T26 40z" fill="#8d1737" />
      <Mata raut={raut} y={47} jarak={11} r={4.5} />
      <Pipi y={56} jarak={16.5} />
      <Mulut raut={raut} y={57} l={4.5} />
    </svg>
  )
}

export function Ayah({ raut = 'biasa', gaya = 'berdiri', className = '' }: Omit<Props, 'bulu' | 'kepala'>) {
  return (
    <svg className={`tokoh orang ${className}`} viewBox="0 0 100 166" aria-hidden="true">
      <ellipse cx="40" cy="160" rx="10" ry="5" fill={SEPATU} /><ellipse cx="60" cy="160" rx="10" ry="5" fill={SEPATU} />
      <path d="M29 122h42l4 35q-25 6-50 0z" fill="#8a5a2f" />
      <path d="M26 136h48M41 122l-2 36M59 122l2 36" stroke="#f3cf6b" strokeOpacity="0.7" strokeWidth="2.5" />
      <path d="M33 78h34q9 20 8 48-25 6-50 0-1-28 8-48z" fill="#2f9e68" />
      <Lengan gaya={gaya} warna="#2f9e68" y={94} />
      <path d="M50 80v30" stroke="#155c38" strokeWidth="3" strokeLinecap="round" />
      <circle cx="21" cy="50" r="6" fill={KULIT} /><circle cx="79" cy="50" r="6" fill={KULIT} />
      <path d="M22 50q-1-22 12-28h32q13 6 12 28z" fill="#33253a" />
      <ellipse cx="50" cy="52" rx="28" ry="29" fill={KULIT} />
      <path d="M24 60c2 18 13 25 26 25s24-7 26-25c-5 8-12 9-26 9s-21-1-26-9z" fill="#33253a" />
      <path d="M23 36q0-30 27-30t27 30q-27-10-54 0z" fill="#1b2a63" />
      <Mata raut={raut} y={49} jarak={12} r={4.5} />
      <g fill="none" stroke="#1b2a63" strokeWidth="2.4"><circle cx="38" cy="49" r="8.5" /><circle cx="62" cy="49" r="8.5" /><path d="M46.5 48q3.5-2 7 0" /></g>
      <Mulut raut={raut} y={66} l={4.5} />
      {raut !== 'senang' && <path d="M44 66q6 5 12 0" className="garis-wajah" stroke="#fff" />}
    </svg>
  )
}

/** Tokoh milik seorang anak. Yang belum memilih tokoh diwakili burungnya. */
export function TokohAnak({ anak, ...sisa }: { anak: Pick<Anak, 'rupa' | 'bulu'> } & Omit<Props, 'bulu'>) {
  if (!anak.rupa) return <Manyar bulu={anak.bulu} className={sisa.className} />
  return anak.rupa === 'putri' ? <Putri bulu={anak.bulu} {...sisa} /> : <Putra bulu={anak.bulu} {...sisa} />
}
