import type { NamaHewan } from './Hewan'

/**
 * Penghuni sarang tiap surah. Gajah dan unta diambil dari Al-Fil dan perjalanan Quraisy, ayam jago dari waktu subuh.
 * Selebihnya sekadar teman, bukan gambaran isi surahnya. Karena itu dunia Al-Qari'ah tidak boleh berisi kupu-kupu atau gunung
 * (ayat 4 dan 5), dan dunia Al-Humazah tidak boleh berisi api.
 */
const TEMAN: Record<number, { siapa: NamaHewan; sebut: string }> = {
  1: { siapa: 'kucing', sebut: 'Kucing' },
  101: { siapa: 'rusa', sebut: 'Rusa' },
  102: { siapa: 'koala', sebut: 'Koala' },
  103: { siapa: 'pinguin', sebut: 'Pinguin' },
  104: { siapa: 'singa', sebut: 'Singa' },
  105: { siapa: 'gajah', sebut: 'Gajah' },
  106: { siapa: 'unta', sebut: 'Unta' },
  107: { siapa: 'panda', sebut: 'Panda' },
  108: { siapa: 'bebek', sebut: 'Bebek' },
  109: { siapa: 'hantu', sebut: 'Burung Hantu' },
  110: { siapa: 'jerapah', sebut: 'Jerapah' },
  111: { siapa: 'kurakura', sebut: 'Kura-kura' },
  112: { siapa: 'domba', sebut: 'Domba' },
  113: { siapa: 'ayam', sebut: 'Ayam Jago' },
  114: { siapa: 'kelinci', sebut: 'Kelinci' },
}
export const teman = (surah: number) => TEMAN[surah] ?? TEMAN[1]
/** undefined kalau bukan nama hewan. */
export const sebutHewan = (siapa: NamaHewan) => Object.values(TEMAN).find((t) => t.siapa === siapa)?.sebut
