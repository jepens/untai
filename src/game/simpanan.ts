import { SURAH } from '../data/daftar'
import { rapikanKeluarga, type Keluarga } from './anak'
import type { Kemajuan, Latihan } from './latihan'
import type { Hafalan, Hari } from './murojaah'
import type { Gabungan } from './pindah'
import type { Riwayat } from './riwayat'
import { rapikanTaman, type NamaHiasan } from './taman'

/** Semua catatan satu anak, disimpan di perangkat ini saja. */
export type Simpanan = {
  kemajuan: Record<number, Kemajuan>
  murojaah: Record<number, Hafalan>
  terakhir?: { surah: number; latihan: Latihan }
  riwayat: Riwayat
  taman: NamaHiasan[]
}

const AWALAN = 'untai:'
/** Anak pertama memakai tempat yang sama seperti sebelum ada pilihan anak, jadi kemajuan lama tidak perlu dipindahkan. */
const tempat = (anak: number) => (anak === 1 ? '' : `${anak}:`)

function baca<T>(kunci: string): T | undefined {
  try {
    return JSON.parse(localStorage.getItem(AWALAN + kunci) ?? 'null') ?? undefined
  } catch {
    return undefined
  }
}

/** false kalau penyimpanan penuh atau diblokir. Permainan tetap jalan, hanya kemajuannya tidak tersimpan. */
function tulis(kunci: string, isi: unknown): boolean {
  try {
    localStorage.setItem(AWALAN + kunci, JSON.stringify(isi))
    return true
  } catch {
    return false
  }
}

export const bacaMurojaah = (anak: number): Simpanan['murojaah'] => baca(`${tempat(anak)}murojaah`) ?? {}

export function bacaSimpanan(anak: number): Simpanan {
  const kemajuan: Simpanan['kemajuan'] = {}
  for (const { nomor } of SURAH) kemajuan[nomor] = baca<Kemajuan>(`${tempat(anak)}kemajuan:${nomor}`) ?? {}
  return {
    kemajuan,
    murojaah: bacaMurojaah(anak),
    terakhir: baca(`${tempat(anak)}terakhir`),
    riwayat: baca(`${tempat(anak)}riwayat`) ?? {},
    taman: rapikanTaman(baca(`${tempat(anak)}taman`)),
  }
}

export const simpanKemajuan = (anak: number, surah: number, isi: Kemajuan) => tulis(`${tempat(anak)}kemajuan:${surah}`, isi)
export const simpanMurojaah = (anak: number, isi: Simpanan['murojaah']) => tulis(`${tempat(anak)}murojaah`, isi)
export const simpanTerakhir = (anak: number, isi: Simpanan['terakhir']) => tulis(`${tempat(anak)}terakhir`, isi)
export const simpanRiwayat = (anak: number, isi: Riwayat) => tulis(`${tempat(anak)}riwayat`, isi)
export const simpanTaman = (anak: number, isi: NamaHiasan[]) => tulis(`${tempat(anak)}taman`, isi)

/** Menyimpan hasil pindahan. false kalau penyimpanan menolak; anak barunya dibatalkan, dan yang sudah ada tidak kehilangan apa pun. */
export function simpanGabungan({ keluarga, hasil }: Gabungan): boolean {
  const jadi =
    hasil.every(
      ({ id, catatan }) =>
        Object.entries(catatan.kemajuan).every(([surah, isi]) => simpanKemajuan(id, Number(surah), isi)) &&
        simpanMurojaah(id, catatan.murojaah) &&
        simpanTaman(id, catatan.taman),
    ) && simpanKeluarga(keluarga)
  // Sisa setengah jadi harus dibuang, supaya tidak terbaca sebagai milik anak yang ditambahkan nanti.
  if (!jadi) for (const h of hasil) if (!h.digabung) hapusSimpanan(h.id)
  return jadi
}

/** Membuang catatan satu anak. Milik saudaranya dan suara yang tersimpan tidak tersentuh. */
export function hapusSimpanan(anak: number) {
  const milik = new RegExp(`^${AWALAN}${tempat(anak)}(kemajuan:\\d+|murojaah|terakhir|riwayat|taman)$`)
  try {
    for (const kunci of Object.keys(localStorage)) if (milik.test(kunci)) localStorage.removeItem(kunci)
  } catch {
    // Penyimpanan diblokir: memang tidak ada yang tersimpan.
  }
}

/** Hari terakhir pesan cadangan dikirim atau disalin. Satu untuk semua anak, karena pesannya memuat semuanya. */
export const bacaCadangan = () => baca<Hari>('cadangan')
export const simpanCadangan = (hari: Hari) => tulis('cadangan', hari)

export const bacaKeluarga = () => rapikanKeluarga(baca('anak'))
export const simpanKeluarga = (isi: Keluarga) => tulis('anak', isi)
