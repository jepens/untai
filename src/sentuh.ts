import { useState } from 'react'
import { bunyikan, type Bunyi } from './game/efek'

export type { Bunyi }
/** Gambar yang melompat dan berbunyi kalau disentuh. ke berubah tiap sentuhan, dipakai sebagai key supaya lompatnya terulang. */
export function useSentuh(bunyi: Bunyi = 'pluk') {
  const [ke, setKe] = useState(0)
  return {
    ke,
    onPointerDown: () => setKe(ke + 1),
    // Bunyinya saat jari diangkat: menggulir layar tidak ikut berbunyi, dan baru di situ iPhone mengizinkan suara.
    onPointerUp: () => bunyikan(bunyi),
  }
}
