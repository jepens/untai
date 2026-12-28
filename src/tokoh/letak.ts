import type { NamaHiasan } from '../game/taman'
import type { NamaHewan } from './Hewan'

/** Letak kaki tiap hiasan di kebun 1200 x 600: tengahnya, garis bawahnya, dan lebarnya. */
export const LETAK: Record<NamaHiasan, [x: number, bawah: number, lebar: number]> = {
  pesawat: [230, 118, 120], capung: [462, 186, 62], balon: [560, 165, 105], merpati: [790, 130, 84], roket: [1010, 172, 118],
  rumahpohon: [118, 392, 215], kincir: [335, 352, 165], pohonapel: [545, 362, 150], kereta: [760, 334, 135], tenda: [945, 362, 135], kaktus: [1098, 372, 92],
  bungamatahari: [262, 448, 104], lentera: [660, 424, 96], payung: [1022, 470, 128],
  tulip: [352, 512, 82], perahu: [648, 516, 108], ikan: [770, 540, 76], nanas: [70, 500, 86],
  semangka: [68, 588, 92], stroberi: [160, 590, 66], landak: [262, 592, 84], sepeda: [496, 594, 122], katak: [876, 572, 84], ketupat: [1012, 592, 86],
}
/** Teman yang surahnya sudah disetor ikut tinggal di kebun, mengintip dari balik semak. */
export const RUMAH: Record<NamaHewan, [x: number, bawah: number, lebar: number]> = {
  unta: [1140, 470, 84], gajah: [440, 440, 92], jerapah: [845, 440, 82], bebek: [556, 520, 66], kelinci: [172, 508, 74], domba: [440, 522, 76],
  ayam: [928, 512, 72], panda: [1110, 556, 82], kucing: [372, 594, 76], kurakura: [764, 596, 74], hantu: [556, 436, 62],
  singa: [172, 444, 66], pinguin: [650, 594, 70], koala: [1166, 596, 62], rusa: [926, 434, 70],
}

/** Tempat hiasan dari kiri, 0 sampai 1. Dipakai untuk menggeser layar ke hiasan yang baru dipasang. */
export const tempatHiasan = (n: NamaHiasan) => LETAK[n][0] / 1200
