import type { ReactNode } from 'react'

/** Ikon empat permainan, masing-masing benda kecil yang punya wajah. */
const wajah = (x: number, y: number) => (
  <>
    <circle cx={x - 4.5} cy={y} r="2.3" fill="#1b2a63" /><circle cx={x + 4.5} cy={y} r="2.3" fill="#1b2a63" />
    <path d={`M${x - 3} ${y + 4}q3 3.5 6 0`} stroke="#1b2a63" strokeWidth="1.9" strokeLinecap="round" fill="none" />
  </>
)
const BENDA = {
  /** Toa masjid */
  tirukan: (
    <>
      <path d="M37 15q6 9 0 18M42 10q10 14 0 28" stroke="#ffd257" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M4 19q0-3 3-3h5L31 6q3-1 3 2v32q0 3-3 2L12 32H7q-3 0-3-3z" fill="#f3a3b6" /><path d="M9 32h8l2 9q-5 3-8 0z" fill="#e0476d" />
      {wajah(21, 22)}
    </>
  ),
  /** Kaca pembesar yang mencari kata hilang */
  lengkapi: (
    <>
      <path d="m31 31 11 11" stroke="#f7b718" strokeWidth="7" strokeLinecap="round" />
      <circle cx="21" cy="21" r="17" fill="#f7b718" /><circle cx="21" cy="21" r="12.5" fill="#e9f3fd" />
      {wajah(21, 20)}
    </>
  ),
  /** Manik di benang */
  susun: (
    <>
      <path d="M0 24h48" stroke="#ffd257" strokeWidth="3.5" />
      <rect x="0" y="16" width="9" height="16" rx="4.5" fill="#f3a3b6" /><rect x="39" y="16" width="9" height="16" rx="4.5" fill="#9fd9b8" />
      <rect x="11.5" y="9" width="25" height="30" rx="11" fill="#fff" />
      {wajah(24, 22)}
    </>
  ),
  /** Ulat yang badannya menyambung */
  sambung: (
    <>
      <circle cx="41" cy="33" r="7" fill="#4fae72" /><circle cx="32" cy="31" r="8.5" fill="#7cc68f" />
      <path d="M11 10 7 3M21 9l4-6" stroke="#9fd9b8" strokeWidth="2.6" strokeLinecap="round" /><circle cx="7" cy="3" r="2.5" fill="#f7b718" /><circle cx="25" cy="3" r="2.5" fill="#f7b718" />
      <circle cx="17" cy="23" r="15" fill="#b9e3a0" />
      {wajah(16, 22)}
    </>
  ),
} satisfies Record<string, ReactNode>
export const Benda = ({ siapa }: { siapa: keyof typeof BENDA }) => <svg viewBox="0 0 48 46" aria-hidden="true">{BENDA[siapa]}</svg>
