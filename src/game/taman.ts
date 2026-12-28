import type { Hari } from './murojaah'
import { jumlahSetor, type Riwayat, type Sehari } from './riwayat'

/**
 * Hiasan taman, hadiah untuk latihan. Urutannya adalah urutan ditawarkan, dan ikut tersimpan di kode pindah HP (pindah.ts):
 * hiasan baru ditambahkan di akhir.
 */
export const HIASAN = {
  balon: 'Balon', kincir: 'Kincir angin', semangka: 'Semangka', kereta: 'Kereta', bungamatahari: 'Bunga matahari', katak: 'Katak',
  pesawat: 'Pesawat', pohonapel: 'Pohon apel', sepeda: 'Sepeda', ikan: 'Ikan', tenda: 'Tenda', tulip: 'Tulip',
  perahu: 'Perahu', merpati: 'Merpati', landak: 'Landak', payung: 'Payung', lentera: 'Lentera', nanas: 'Nanas',
  roket: 'Roket', rumahpohon: 'Rumah pohon', stroberi: 'Stroberi', ketupat: 'Ketupat', capung: 'Capung', kaktus: 'Kaktus',
} as const
export type NamaHiasan = keyof typeof HIASAN
export const SEMUA_HIASAN = Object.keys(HIASAN) as NamaHiasan[]

/** Cukup satu surah pendek dilatih sekali. Setor satu surah juga dihitung, lancar atau belum. */
export const TARGET_AYAT = 6

const tercapai = (h: Sehari | undefined) => !!h && (h.ayat >= TARGET_AYAT || jumlahSetor(h) > 0)

/** Paling banyak satu hadiah untuk tiap hari latihan. Yang belum sempat dibuka tetap menunggu. */
export const hadiahMenunggu = (r: Riwayat, taman: NamaHiasan[]) =>
  Math.min(Object.values(r).filter((h) => tercapai(h) && !h.hadiah).length, SEMUA_HIASAN.length - taman.length)

/** Berapa ayat lagi sampai hadiah hari ini. 0 kalau sudah tercapai, atau tamannya sudah lengkap. */
export const sisaAyat = (r: Riwayat, taman: NamaHiasan[], hari: Hari) =>
  tercapai(r[hari]) || r[hari]?.hadiah || taman.length >= SEMUA_HIASAN.length ? 0 : TARGET_AYAT - (r[hari]?.ayat ?? 0)

/** Anak memilih sendiri dari tiga yang terlihat jelas. Tidak ada undian. */
export const tawaran = (taman: NamaHiasan[]) => SEMUA_HIASAN.filter((n) => !taman.includes(n)).slice(0, 3)

/** undefined kalau memang tidak ada hadiah yang menunggu, atau pilihannya tidak sedang ditawarkan. */
export function ambilHadiah(riwayat: Riwayat, taman: NamaHiasan[], pilihan: NamaHiasan): { riwayat: Riwayat; taman: NamaHiasan[] } | undefined {
  if (!hadiahMenunggu(riwayat, taman) || !tawaran(taman).includes(pilihan)) return undefined
  const hari = Object.keys(riwayat).filter((h) => tercapai(riwayat[h]) && !riwayat[h].hadiah).sort()[0]
  return { riwayat: { ...riwayat, [hari]: { ...riwayat[hari], hadiah: true } }, taman: [...taman, pilihan] }
}

/** Isi penyimpanan bisa dari versi lain, jadi hanya hiasan yang dikenal yang dipakai. */
export const rapikanTaman = (isi: unknown): NamaHiasan[] => (Array.isArray(isi) ? SEMUA_HIASAN.filter((n) => isi.includes(n)) : [])
