import type { Letak } from './letak'

export const SUDUT = 32
export type Pandangan = { pusat: [number, number, number]; /** Putaran mengelilingi pulau. 0 berarti dari depan. */ putar: number; /** Dari tegak lurus di atas (0) ke mendatar. */ rebah: number; jauh: number }

const setengah = Math.tan((SUDUT * Math.PI) / 360)
/** Seluruh pulau, pas di layar mana pun. rasio adalah lebar dibagi tinggi ruang yang terlihat. */
export function seluruhPulau(rasio: number): Pandangan {
  const tegak = rasio < 1.1
  return { pusat: [0, 0.4, 0], putar: -0.12, rebah: tegak ? 0.86 : 1.08, jauh: Math.max(10.6 / (setengah * rasio), (tegak ? 9.4 : 8) / setengah) }
}
/** Mendekat ke satu penghuni, dari sisi luar pulau supaya tidak terhalang yang lain. */
export function dekati({ x, z, y = 0, besar = 1 }: Letak, rasio: number): Pandangan {
  return { pusat: [x * 0.92, y + 0.9 * besar, z * 0.92], putar: arah(x, z), rebah: 0.98, jauh: Math.max(4.6 / (setengah * rasio), 4.2 / setengah) }
}
/** Arah hadap yang wajar di letak itu: sedikit serong keluar, tidak pernah membelakangi depan pulau. */
export const arah = (x: number, z: number) => Math.atan2(x, z + 15)
export function posisi({ pusat: [x, y, z], putar, rebah, jauh }: Pandangan): [number, number, number] {
  const datar = Math.sin(rebah) * jauh
  return [x + Math.sin(putar) * datar, y + Math.cos(rebah) * jauh, z + Math.cos(putar) * datar]
}
