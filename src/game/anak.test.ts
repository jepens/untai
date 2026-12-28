import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MAKS_ANAK, MAKS_NAMA, anakAktif, buluKosong, hapusAnak, rapikanKeluarga, salahNama, sebutAnak, tambahAnak, ubahAnak } from './anak'
import { bacaKeluarga, bacaSimpanan, hapusSimpanan, simpanKeluarga, simpanKemajuan, simpanMurojaah, simpanTerakhir } from './simpanan'

const AWAL = rapikanKeluarga(undefined)

describe('daftar anak', () => {
  it('HP yang belum punya daftar mulai dengan satu anak tanpa nama', () => {
    expect(AWAL).toEqual({ daftar: [{ id: 1, nama: '', bulu: 'kunyit' }], aktif: 1 })
    expect(sebutAnak(AWAL.daftar[0])).toBe('Anak 1')
  })

  it('anak baru langsung aktif, dan warna burungnya tidak ditawarkan lagi ke saudaranya', () => {
    const k = tambahAnak(AWAL, '  Umar   Hadi ', 'daun')
    expect(anakAktif(k)).toEqual({ id: 2, nama: 'Umar Hadi', bulu: 'daun' })
    expect(buluKosong(k)).not.toContain('daun')
    expect(buluKosong(k, 2)).toContain('daun')
  })

  it('jumlah anak dibatasi oleh jumlah warna burung', () => {
    let k = AWAL
    for (let i = 0; i < 10 && buluKosong(k).length; i++) k = tambahAnak(k, `Anak ke-${i}`, buluKosong(k)[0])
    expect(k.daftar).toHaveLength(MAKS_ANAK)
    expect(tambahAnak(k, 'Lagi', 'kunyit')).toBe(k)
  })

  it('nama kosong atau kembar ditolak, tetapi nama sendiri boleh disimpan lagi', () => {
    const k = tambahAnak(AWAL, 'Umar', 'daun')
    expect(salahNama(k, '   ')).toBeTruthy()
    expect(salahNama(k, ' umar ')).toBeTruthy()
    expect(salahNama(k, 'anak 1')).toBeTruthy()
    expect(salahNama(k, 'Umar', 2)).toBeUndefined()
    expect(ubahAnak(k, 2, 'x'.repeat(40), 'laut').daftar[1].nama).toHaveLength(MAKS_NAMA)
  })

  it('menghapus anak aktif pindah ke saudaranya, dan anak terakhir tidak bisa dihapus', () => {
    const k = tambahAnak(AWAL, 'Umar', 'daun')
    expect(hapusAnak(k, 2)).toEqual(AWAL)
    expect(hapusAnak(k, 1).aktif).toBe(2)
    expect(hapusAnak(AWAL, 1)).toBe(AWAL)
  })

  it('catatan yang rusak dirapikan tanpa membuang anak yang masih utuh', () => {
    const k = rapikanKeluarga({ daftar: [null, { id: 'x' }, { id: 3, nama: 'Aisyah', bulu: 'entah' }, { id: 3, nama: 'Kembar', bulu: 'daun' }, { id: 4, nama: 'Umar', bulu: 'kunyit' }], aktif: 99 })
    expect(k.daftar.map((a) => [a.id, a.nama])).toEqual([[3, 'Aisyah'], [4, 'Umar']])
    expect(new Set(k.daftar.map((a) => a.bulu)).size).toBe(2)
    expect(k.aktif).toBe(3)
    for (const rusak of [null, 'teks', 7, [], { daftar: {} }]) expect(rapikanKeluarga(rusak)).toEqual(AWAL)
  })
})

describe('simpanan per anak', () => {
  beforeEach(() => {
    const isi = new Map<string, string>()
    const palsu = {
      getItem: (k: string) => isi.get(k) ?? null,
      setItem(k: string, v: string) { isi.set(k, v); Object.defineProperty(this, k, { value: v, enumerable: true, configurable: true }) },
      removeItem(k: string) { isi.delete(k); delete (this as Record<string, unknown>)[k] },
    }
    for (const n of ['getItem', 'setItem', 'removeItem']) Object.defineProperty(palsu, n, { enumerable: false })
    vi.stubGlobal('localStorage', palsu)
  })

  const h = { tingkat: 0, jatuhTempo: '2026-12-28', terakhir: '2026-12-27' }

  it('anak pertama membaca kemajuan dari versi sebelum ada pilihan anak', () => {
    localStorage.setItem('untai:kemajuan:114', '{"hafalan":{"1":"mandiri"}}')
    localStorage.setItem('untai:murojaah', JSON.stringify({ 114: h }))
    expect(bacaSimpanan(bacaKeluarga().aktif)).toMatchObject({ kemajuan: { 114: { hafalan: { 1: 'mandiri' } } }, murojaah: { 114: h } })
  })

  it('catatan dua anak tidak bercampur, dan menghapus satu anak tidak menyentuh saudaranya', () => {
    for (const anak of [1, 2, 12]) {
      simpanKemajuan(anak, 114, { hafalan: { [anak]: 'mandiri' } })
      simpanMurojaah(anak, { [anak === 1 ? 114 : 108]: h })
      simpanTerakhir(anak, { surah: 114, latihan: 'hafalan' })
    }
    simpanKeluarga(tambahAnak(AWAL, 'Umar', 'daun'))
    const kakak = bacaSimpanan(12)
    expect(bacaSimpanan(1).kemajuan[114]).toEqual({ hafalan: { 1: 'mandiri' } })
    hapusSimpanan(2)
    expect(bacaSimpanan(2)).toEqual(bacaSimpanan(99))
    expect(bacaSimpanan(12)).toEqual(kakak)
    hapusSimpanan(1)
    expect(bacaSimpanan(1)).toEqual(bacaSimpanan(99))
    expect(bacaSimpanan(12)).toEqual(kakak)
    expect(bacaKeluarga().daftar).toHaveLength(2)
  })
})
