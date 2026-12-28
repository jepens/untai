import { describe, expect, it } from 'vitest'
import { setorBelumIkut } from './cadangan'
import { tambahHari } from './murojaah'
import { catatAyat, catatSetor, type Riwayat } from './riwayat'

const H = '2026-12-28'
const setor = (...isi: [mundur: number, surah: number][]) => isi.reduce<Riwayat>((r, [n, s]) => catatSetor(r, tambahHari(H, -n), s, true), {})

describe('setoran yang belum ikut cadangan', () => {
  it('belum pernah dicadangkan: semua setoran dihitung, latihan biasa tidak', () => {
    expect(setorBelumIkut([catatAyat(setor([5, 114], [2, 113]), H, 'mandiri', 30)], undefined, H)).toBe(2)
    expect(setorBelumIkut([{}], undefined, H)).toBe(0)
  })
  it('setoran semua anak dijumlahkan', () => {
    expect(setorBelumIkut([setor([1, 114]), setor([1, 114], [0, 112])], undefined, H)).toBe(3)
  })
  it('hanya yang sesudah hari cadangan terakhir', () => {
    expect(setorBelumIkut([setor([5, 114], [3, 113], [1, 112])], tambahHari(H, -3), H)).toBe(1)
    expect(setorBelumIkut([setor([5, 114], [0, 113])], H, H)).toBe(0)
  })
  it('tanggal cadangan di masa depan karena jam HP pernah salah: diabaikan', () => {
    expect(setorBelumIkut([setor([1, 114])], tambahHari(H, 900), H)).toBe(1)
  })
})
