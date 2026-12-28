import type { CSSProperties } from 'react'

import { Balon } from '../tokoh/Hiasan'

const WARNA = ['#f7b718', '#f26d8d', '#5fc3d8', '#6cc488', '#9c88dd', '#ffffff']

/** Balon pesta naik, lalu manik dan bintang berjatuhan sekali saat anak menyelesaikan sesuatu. */
export const ManikJatuh = () => (
  <>
  <span className="balon-pesta" aria-hidden="true"><Balon warna="#f26d8d" /><Balon warna="#5fc3d8" /><Balon warna="#ffc93c" /><Balon warna="#9c88dd" /></span>
  <span className="manik-jatuh" aria-hidden="true">
    {Array.from({ length: 30 }, (_, i) => (
      <i key={i} className={i % 3 ? undefined : 'bintang'} style={{ left: `${(i * 37) % 100}%`, background: WARNA[i % WARNA.length], animationDelay: `${(i % 10) * 0.09}s`, '--putar': `${i % 2 ? 200 : -160}deg` } as CSSProperties} />
    ))}
  </span>
  </>
)
