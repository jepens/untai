import type { Kata } from '../game/susun'
import { Manyar } from './Manyar'

/** terisi: sudah ada sejak awal. baru: dipasang anak. aktif: ditunggu sekarang. kosong: menunggu giliran. */
export type Keadaan = 'terisi' | 'baru' | 'aktif' | 'kosong'

type Props = { kata: Kata[]; keadaan: (indeks: number) => Keadaan; samar?: boolean }

export function Untaian({ kata, keadaan, samar = false }: Props) {
  return (
    <div className="untaian" lang="ar" dir="rtl">
      {kata.map((k, i) => {
        const ini = keadaan(i)
        const terisi = ini === 'terisi' || ini === 'baru'
        return (
          <span key={i} className={`lubang ${terisi ? 'terisi' : ini} ${ini === 'baru' ? 'baru' : ''}`}>
            {ini === 'aktif' && <Manyar className="manyar" />}
            <span className="manik">
              {(terisi || samar) && <span aria-hidden={!terisi || undefined}>{k.teks}</span>}
            </span>
          </span>
        )
      })}
    </div>
  )
}
