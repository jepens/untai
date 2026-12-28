import type { ReactNode } from 'react'
import { TINTA } from './Wajah'

/** Benda berwajah dan tanda yang dipakai di halaman Panduan. */
const Muka = ({ x, y, j = 9 }: { x: number; y: number; j?: number }) => (
  <>
    <circle cx={x - j} cy={y} r="3" fill={TINTA} /><circle cx={x + j} cy={y} r="3" fill={TINTA} />
    <ellipse cx={x - j - 4} cy={y + 6} rx="3.4" ry="2.2" fill="#f58ab0" opacity="0.75" /><ellipse cx={x + j + 4} cy={y + 6} rx="3.4" ry="2.2" fill="#f58ab0" opacity="0.75" />
    <path d={`M${x - 4.5} ${y + 4}q4.5 5.500 9 0`} stroke={TINTA} strokeWidth="2.4" strokeLinecap="round" fill="none" />
  </>
)

/** Pintu ke Panduan di beranda dan layar pertama. */
export const Buku = () => (
  <svg viewBox="0 0 64 52" aria-hidden="true">
    <path d="M2 12q15-7 30 1 15-8 30-1v35q-15-6-30 3-15-9-30-3z" fill="#e0476d" />
    <path d="M7 8q13-5 25 3 12-8 25-3v33q-13-5-25 4Q20 36 7 41z" fill="#fff" />
    <path d="M32 11v33" stroke="#d5e4f5" strokeWidth="2.5" />
    <path d="M13 15q7-1.500 13 1.500" stroke="#f7b718" strokeWidth="3" strokeLinecap="round" fill="none" /><path d="M38 16.500q6-3 13-1.500" stroke="#5fc3d8" strokeWidth="3" strokeLinecap="round" fill="none" />
    <Muka x={32} y={27} />
  </svg>
)
export const Kopi = () => (
  <svg viewBox="0 0 64 52" aria-hidden="true">
    <path d="M22 11q-4-4 0-8M32 11q-4-4 0-8" stroke="#a9c8e8" strokeWidth="3" strokeLinecap="round" fill="none" />
    <path d="M44 22h5a7 7 0 0 1 0 15h-7" stroke="#e0476d" strokeWidth="5" fill="none" /><path d="M9 16h37v17q0 13-13 13H22Q9 46 9 33z" fill="#f0597f" />
    <ellipse cx="27.500" cy="16" rx="18.500" ry="4.500" fill="#fff" /><ellipse cx="27.500" cy="16.500" rx="15" ry="3" fill="#8a5a3b" /><path d="M5 49h45" stroke="#f7b718" strokeWidth="4" strokeLinecap="round" />
    <Muka x={27.5} y={30} />
  </svg>
)
export const Ponsel = () => (
  <svg viewBox="0 0 64 52" aria-hidden="true">
    <rect x="16" y="1" width="32" height="50" rx="7" fill="#31458f" /><rect x="19.500" y="6" width="25" height="38" rx="3.500" fill="#cdeafd" /><path d="M19.500 36q12-8 25 0v5q0 3-3.500 3H23q-3.500 0-3.500-3z" fill="#7cc68f" />
    <circle cx="32" cy="47.500" r="1.800" fill="#fff" /><Muka x={32} y={20} j={6} />
  </svg>
)
export const Tanya = () => (
  <svg viewBox="0 0 64 52" aria-hidden="true">
    <path d="M12 4h40a9 9 0 0 1 9 9v20a9 9 0 0 1-9 9H30L17 51v-9h-5a9 9 0 0 1-9-9V13a9 9 0 0 1 9-9z" fill="#ffd257" />
    <path d="M26 17q0-6 6-6t6 5.500q0 4-6 6.500v3" stroke={TINTA} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx="32" cy="34" r="2.800" fill={TINTA} />
  </svg>
)

/** Tangan yang menunjuk ke atas. Selalu dipasang di bawah tombolnya, supaya tidak menutupi tulisan. */
export const Telunjuk = () => (
  <svg className="telunjuk" viewBox="0 0 46 60" aria-hidden="true">
    <path d="M14 8.500a5.500 5.500 0 0 1 11 0V25q3.500-3 6.500-.8 3.300-1.700 6 1 4.500.3 4.500 5.300V37q0 9-7 13H17Q10 44 4.500 36q-3-5.500 1-7 4-1.200 8.500 3.500z" fill="#f6cda4" stroke={TINTA} strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M25 25v7M31.500 25v6.500M37.500 26.500V32" stroke={TINTA} strokeWidth="2.400" strokeLinecap="round" /><rect x="13" y="48" width="25" height="11" rx="3.500" fill="#e0476d" stroke={TINTA} strokeWidth="2.6" />
  </svg>
)

const garis = (isi: ReactNode) => <svg className="simbol" viewBox="0 0 48 48" aria-hidden="true">{isi}</svg>
/** Tanda di HP dan browser, digambar mirip aslinya supaya mudah dikenali. */
const SIMBOL = {
  peramban: garis(<><circle cx="24" cy="24" r="19" /><path d="M5 24h38M24 5q-19 19 0 38M24 5q19 19 0 38" /></>),
  bagikan: garis(<path d="M16 20h-5v23h26V20h-5M24 31V6M15 14l9-9 9 9" />),
  tambah: garis(<><rect x="6" y="6" width="36" height="36" rx="8" /><path d="M24 16v16M16 24h16" /></>),
  titik: garis(<g fill="currentColor"><circle cx="24" cy="10" r="2.500" /><circle cx="24" cy="24" r="2.500" /><circle cx="24" cy="38" r="2.500" /></g>),
  saklar: <svg className="simbol" viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="11" width="44" height="26" rx="13" fill="#2f9e4f" stroke="none" /><circle cx="33" cy="24" r="10" fill="#fff" stroke="none" /></svg>,
  untai: <img className="simbol" src="/ikon.svg" alt="" />,
  lonceng: garis(<><rect x="6" y="9" width="36" height="33" rx="6" /><path d="M6 19h36M16 4v9M32 4v9M24 25v7l5 3" /></>),
  pesan: garis(<><path d="M12 6h24a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7H22l-10 8v-8a7 7 0 0 1-7-7V13a7 7 0 0 1 7-7z" /><path d="M16 20h13M24 14l6 6-6 6" /></>),
}
export const Simbol = ({ siapa }: { siapa: keyof typeof SIMBOL }) => SIMBOL[siapa]
