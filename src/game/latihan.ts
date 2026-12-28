import type { Hasil, Surah } from './susun'

/** Lima latihan, dari yang paling mudah. Susun ayat dihitung dua: dengan bayangan dan dari hafalan. */
export type Latihan = 'tirukan' | 'lengkapi' | 'bayangan' | 'hafalan' | 'sambung'
export const URUTAN: Latihan[] = ['tirukan', 'lengkapi', 'bayangan', 'hafalan', 'sambung']

export const NAMA: Record<Latihan, { judul: string; mulai: string; jadi: string }> = {
  tirukan: { judul: 'Dengar dan tirukan', mulai: 'Mulai menirukan', jadi: 'sudah kamu tirukan' },
  lengkapi: { judul: 'Lengkapi kata', mulai: 'Mulai melengkapi', jadi: 'sudah lengkap' },
  bayangan: { judul: 'Susun ayat', mulai: 'Mulai merangkai', jadi: 'sudah terangkai' },
  hafalan: { judul: 'Susun dari hafalan', mulai: 'Mulai merangkai', jadi: 'sudah terangkai' },
  sambung: { judul: 'Sambung ayat', mulai: 'Mulai menyambung', jadi: 'sudah tersambung' },
}

/** Hasil terakhir per nomor ayat, dipisah per latihan. */
export type Kemajuan = Partial<Record<Latihan, Record<number, Hasil>>>

/** Indeks ayat yang dilatih. Sambung mulai dari ayat 2, karena ayat 1 tidak punya pendahulu. */
export const bagian = (surah: Surah, latihan: Latihan) => surah.ayat.map((_, i) => i).slice(latihan === 'sambung' ? 1 : 0)

const jumlahJadi = (surah: Surah, k: Kemajuan, l: Latihan) =>
  bagian(surah, l).filter((i) => k[l]?.[surah.ayat[i].nomor]).length

export const tuntas = (surah: Surah, k: Kemajuan, l: Latihan) => jumlahJadi(surah, k, l) === bagian(surah, l).length

/** Seberapa penuh sarang surah ini, 0 sampai 1. */
export function isiSarang(surah: Surah, k: Kemajuan): number {
  const jumlah = (f: (l: Latihan) => number) => URUTAN.reduce((j, l) => j + f(l), 0)
  return jumlah((l) => jumlahJadi(surah, k, l)) / jumlah((l) => bagian(surah, l).length)
}

/** Latihan yang dibuka lebih dulu: yang terakhir dimainkan kalau belum tuntas, selain itu yang pertama belum tuntas. */
export function latihanAwal(surah: Surah, k: Kemajuan, terakhir?: Latihan): Latihan {
  if (terakhir && !tuntas(surah, k, terakhir)) return terakhir
  return URUTAN.find((l) => !tuntas(surah, k, l)) ?? terakhir ?? 'hafalan'
}

/** Ayat yang masih butuh bantuan saat dikerjakan dari hafalan. */
export const ayatLemah = (surah: Surah, k: Kemajuan) =>
  surah.ayat.map((a) => a.nomor).filter((n) => k.hafalan?.[n] === 'dibantu' || k.sambung?.[n] === 'dibantu')
