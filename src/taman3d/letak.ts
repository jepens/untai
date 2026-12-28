import type { NamaHiasan } from '../game/taman'
import type { NamaHewan } from '../tokoh/Hewan'

/** Letak di pulau: x ke kanan, z ke arah layar. Pulaunya berjari-jari 10. */
export type Letak = { x: number; z: number; /** Tinggi untuk yang terbang. */ y?: number; besar?: number; hadap?: number }

export const MASJID = { x: -3.9, z: -5.4, besar: 1.05, hadap: 0.35, jari: 2.5 }
export const KOLAM = { x: 4.5, z: 2.2, a: 2.6, b: 2 }
export const JALAN = [[0.3, 8.6], [0, 7.5], [0.2, 6.4], [-0.1, 5.3], [0.1, 4.2], [-0.3, 3.1], [-0.2, 2], [-0.7, 0.9], [-1.2, -0.2], [-1.9, -1.2], [-2.5, -2.1]] as const
export const POHON = [
  { x: -0.4, z: -8.7, s: 0.95, jenis: 'cemara' }, { x: 1.5, z: -8.9, s: 0.72, jenis: 'cemara' }, { x: -7.9, z: -4.9, s: 0.85, jenis: 'cemara' }, { x: 8.7, z: -4.2, s: 0.8, jenis: '#f7a8c0' }, { x: 9, z: 2.6, s: 0.9, jenis: 'bambu' },
] as const

/** Letak hiasan. Jaraknya dijaga taman3d.test.ts: tidak ada yang bertumpukan walaupun tamannya penuh. */
export const LETAK_HIASAN: Record<NamaHiasan, Letak> = {
  rumahpohon: { x: -7.6, z: -2.6, besar: 1.05 }, kincir: { x: 3.6, z: -6.8, besar: 1.1 }, pohonapel: { x: 6.6, z: -5.6, besar: 1.05 }, roket: { x: 1.4, z: -6.4 }, tenda: { x: 7.6, z: -1.8, besar: 1.05 }, kereta: { x: 3, z: -4, hadap: -0.6 },
  balon: { x: 0.5, z: -4.5 }, kaktus: { x: 5.4, z: -3, besar: 0.95 }, bungamatahari: { x: -5.4, z: -1.6 }, lentera: { x: -2.6, z: -0.4 }, payung: { x: 7.1, z: 4.8, besar: 1.1 }, tulip: { x: -8.2, z: 0.4 },
  nanas: { x: -8.4, z: 2.3 }, semangka: { x: -6.4, z: 4.8, besar: 0.85 }, stroberi: { x: -5, z: 6.6 }, landak: { x: -2.9, z: 7.6 }, sepeda: { x: 2.6, z: 6.8 }, ketupat: { x: 5, z: 6.6, besar: 0.95 }, katak: { x: 1.5, z: 3.8, besar: 0.9 },
  perahu: { x: 5.3, z: 1.3 }, ikan: { x: 3, z: 1.6, besar: 0.8 },
  pesawat: { x: 3, z: 5, y: 4.4 }, merpati: { x: -3, z: 4.5, y: 3.9 }, capung: { x: 6.2, z: 3.2, y: 1.9 },
}
/** Letak teman yang surahnya sudah disetor. */
export const LETAK_TEMAN: Record<NamaHewan, Letak> = {
  unta: { x: 5.2, z: -1.2, besar: 1.1 }, gajah: { x: -0.6, z: -2.4, besar: 1.2 }, jerapah: { x: 1.6, z: -2.2, besar: 1.1 }, kelinci: { x: -5.4, z: 1.2, besar: 1.1 }, domba: { x: -3.6, z: 1.6, besar: 1.1 }, ayam: { x: -6.6, z: 2.6, besar: 1.1 },
  panda: { x: 8.4, z: 0.6, besar: 1.1 }, kucing: { x: -1.9, z: 4.8, besar: 1.1 }, kurakura: { x: 2.8, z: 4.9, besar: 1.1 }, hantu: { x: -5.8, z: -0.2, besar: 1.05 }, singa: { x: 0.8, z: 0.4, besar: 1.1 }, pinguin: { x: -3.4, z: 3.4, besar: 1.1 },
  koala: { x: -4.4, z: 5, besar: 1.1 }, rusa: { x: 3, z: -1.4, besar: 1.1 }, bebek: { x: 4.3, z: 2.9, besar: 0.95 },
}
export const LETAK_ANAK: Letak = { x: -1.4, z: 6.6, besar: 1.15 }
