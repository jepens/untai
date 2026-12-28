import { describe, expect, it } from 'vitest'
import { catatSetoran, hariIni, sebutHari, selisihHari, tambahHari, waktunya, type Hafalan } from './murojaah'

describe('tanggal', () => {
  it('memakai tanggal lokal, bukan UTC', () => {
    expect(hariIni(new Date(2026, 11, 28, 0, 5))).toBe('2026-12-28')
    expect(hariIni(new Date(2026, 11, 28, 23, 55))).toBe('2026-12-28')
  })
  it('melewati akhir bulan, akhir tahun, dan tahun kabisat', () => {
    expect(tambahHari('2026-12-31', 1)).toBe('2027-01-01')
    expect(tambahHari('2028-02-28', 1)).toBe('2028-02-29')
    expect(selisihHari('2026-12-28', '2027-01-27')).toBe(30)
  })
  it('disebut dengan bahasa sehari-hari, tanpa kata "terlambat"', () => {
    expect(sebutHari('2026-12-28', '2026-12-28')).toBe('hari ini')
    expect(sebutHari('2026-12-29', '2026-12-28')).toBe('besok')
    expect(sebutHari('2026-12-31', '2026-12-28')).toBe('3 hari lagi')
    expect(sebutHari('2026-12-01', '2026-12-28')).toBe('hari ini')
  })
})

describe('jadwal murojaah', () => {
  it('berjarak 1, 3, 7, 14, 30 hari, lalu tetap 30', () => {
    let h: Hafalan | undefined
    let hari = '2026-12-28'
    const jarak: number[] = []
    for (let i = 0; i < 7; i++) {
      h = catatSetoran(h, true, hari)!
      jarak.push(selisihHari(hari, h.jatuhTempo))
      hari = h.jatuhTempo
    }
    expect(jarak).toEqual([1, 3, 7, 14, 30, 30, 30])
  })
  it('kembali ke 1 hari kalau perlu diulang', () => {
    const lama = { tingkat: 4, jatuhTempo: '2027-01-10', terakhir: '2026-12-11' }
    expect(catatSetoran(lama, false, '2027-01-10')).toEqual({ tingkat: 0, jatuhTempo: '2027-01-11', terakhir: '2027-01-10' })
  })
  it('tidak menaikkan jarak kalau disetor sebelum waktunya', () => {
    const lama = catatSetoran(undefined, true, '2026-12-28')!
    const lagi = catatSetoran(lama, true, '2026-12-28')!
    expect(lagi).toEqual(lama)
  })
  it('tidak memasukkan surah yang belum pernah lancar', () => {
    expect(catatSetoran(undefined, false, '2026-12-28')).toBeUndefined()
  })
  it('menghitung dari hari setoran, bukan dari jadwal yang terlewat', () => {
    const lama = { tingkat: 1, jatuhTempo: '2027-01-01', terakhir: '2026-12-29' }
    expect(catatSetoran(lama, true, '2027-01-20')!.jatuhTempo).toBe('2027-01-27')
  })
  it('jatuh tempo pada harinya dan sesudahnya', () => {
    const h = { tingkat: 0, jatuhTempo: '2026-12-29', terakhir: '2026-12-28' }
    expect([waktunya(undefined, '2026-12-29'), waktunya(h, '2026-12-28'), waktunya(h, '2026-12-29'), waktunya(h, '2027-02-01')]).toEqual([false, false, true, true])
  })
})
