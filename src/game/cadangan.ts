import type { Hari } from './murojaah'
import { jumlahSetor, type Riwayat } from './riwayat'

/** Sesudah sekian setoran yang belum ikut cadangan, orang tua diingatkan. */
export const BATAS_SETOR = 3

/**
 * Jumlah setoran semua anak sejak cadangan terakhir. Setoran di hari cadangannya dibuat dianggap sudah ikut.
 * Tanggal cadangan yang belum terjadi (jam HP pernah salah) diabaikan, supaya pengingatnya tidak mati selamanya.
 */
export function setorBelumIkut(riwayat: Riwayat[], cadangan: Hari | undefined, hari: Hari): number {
  const sejak = cadangan && cadangan <= hari ? cadangan : ''
  return riwayat.flatMap((r) => Object.entries(r)).reduce((n, [h, isi]) => (h > sejak ? n + jumlahSetor(isi) : n), 0)
}
