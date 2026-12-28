import { describe, expect, it } from 'vitest'
import { cariSurah } from '../data/daftar'
import { URUTAN, ayatLemah, bagian, isiSarang, latihanAwal, tuntas, type Kemajuan } from './latihan'

const kausar = cariSurah(108)!
const penuh = (nomor: number[]) => Object.fromEntries(nomor.map((n) => [n, 'mandiri' as const]))
const semua: Kemajuan = { tirukan: penuh([1, 2, 3]), lengkapi: penuh([1, 2, 3]), bayangan: penuh([1, 2, 3]), hafalan: penuh([1, 2, 3]), sambung: penuh([2, 3]) }

describe('latihan', () => {
  it('Sambung melatih ayat 2 dan seterusnya', () => {
    expect(bagian(kausar, 'sambung')).toEqual([1, 2])
    expect(bagian(kausar, 'hafalan')).toEqual([0, 1, 2])
  })
  it('sarang terisi dari 0 sampai tepat 1', () => {
    expect(isiSarang(kausar, {})).toBe(0)
    expect(isiSarang(kausar, { tirukan: penuh([1, 2, 3]) })).toBeCloseTo(3 / 14)
    expect(isiSarang(kausar, semua)).toBe(1)
  })
  it('tuntas hanya kalau semua ayat selesai', () => {
    expect(tuntas(kausar, { hafalan: penuh([1, 2]) }, 'hafalan')).toBe(false)
    expect(URUTAN.every((l) => tuntas(kausar, semua, l))).toBe(true)
  })
  it('membuka latihan terakhir yang belum tuntas, lalu berpindah ke yang berikutnya', () => {
    expect(latihanAwal(kausar, {})).toBe('tirukan')
    expect(latihanAwal(kausar, {}, 'hafalan')).toBe('hafalan')
    expect(latihanAwal(kausar, { tirukan: penuh([1, 2, 3]) }, 'tirukan')).toBe('lengkapi')
    expect(latihanAwal(kausar, semua, 'sambung')).toBe('sambung')
  })
  it('mencatat ayat yang masih dibantu saat dari hafalan, bukan saat berlatih', () => {
    expect(ayatLemah(kausar, { bayangan: { 1: 'dibantu' }, hafalan: { 2: 'dibantu', 3: 'mandiri' }, sambung: { 3: 'dibantu' } })).toEqual([2, 3])
  })
})
