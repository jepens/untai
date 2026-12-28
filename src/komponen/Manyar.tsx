import type { CSSProperties } from 'react'
import { warnaBulu, type Bulu } from '../game/anak'

/** Burung manyar, si penganyam sarang. Menghadap kiri, searah untaian ayat berjalan. Tanpa bulu: warna milik anak yang aktif. */
export function Manyar({ className, bulu }: { className?: string; bulu?: Bulu }) {
  return (
    <svg className={className} style={bulu && (warnaBulu(bulu) as CSSProperties)} viewBox="0 0 72 60" aria-hidden="true">
      <path d="M50 36 71 26l-3 10 4 7-20 2z" fill="#6b4a2b" />
      <path d="M33 50v8M42 50v8" stroke="#e08a2c" strokeWidth="3.4" strokeLinecap="round" />
      <ellipse cx="39" cy="37" rx="20" ry="17" fill="var(--badan)" />
      <path d="M38 30c12-3 21 2 22 10-8 8-20 7-25-1-2-4 0-8 3-9z" fill="#8a5f35" />
      <path d="M42 36c5 0 9 1 12 4M41 41c5 1 8 1 11 0" stroke="var(--badan)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M24 4q-2-5 3-5 0 3 1 4 2-3 5-2-1 5-4 7z" fill="var(--kepala)" />
      <circle cx="25" cy="21" r="18" fill="var(--kepala)" />
      <path d="M9 14C15 9 28 9 33 18c2 9-5 17-14 17C10 34 5 22 9 14z" fill="#5d3a20" />
      <path d="M11 20 0 26.5 12 32q5-6-1-12z" fill="#f28a2a" />
      <circle cx="22" cy="21" r="6.4" fill="#fff" />
      <g className="kedip"><circle cx="20.5" cy="21" r="4.2" fill="#1b2a63" /><circle cx="19" cy="19.4" r="1.6" fill="#fff" /></g>
      <ellipse cx="31" cy="30" rx="4" ry="2.8" fill="#f26d8d" opacity="0.7" />
    </svg>
  )
}
