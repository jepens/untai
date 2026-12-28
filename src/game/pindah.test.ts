import { describe, expect, it } from 'vitest'
import { SURAH } from '../data/daftar'
import { MAKS_ANAK, SEMUA_BULU, rapikanKeluarga, tambahAnak, type Keluarga } from './anak'
import { URUTAN, bagian, type Kemajuan } from './latihan'
import { SEMUA_HIASAN } from './taman'
import { bacaKode, buatKode, gabung, ringkas, susunPesan, type Bawaan, type Catatan } from './pindah'

/** Acak yang bisa diulang, supaya tes yang gagal selalu gagal di tempat yang sama. */
function dadu(benih: number) {
  return () => {
    benih = (benih * 1664525 + 1013904223) >>> 0
    return benih / 2 ** 32
  }
}
function catatanAcak(r: () => number): Catatan {
  const c: Catatan = { kemajuan: {}, murojaah: {}, taman: SEMUA_HIASAN.filter(() => r() < 0.4) }
  for (const s of SURAH) {
    const k: Kemajuan = {}
    for (const l of URUTAN) for (const i of bagian(s, l)) if (r() < 0.5) (k[l] ??= {})[s.ayat[i].nomor] = r() < 0.7 ? 'mandiri' : 'dibantu'
    if (Object.keys(k).length) c.kemajuan[s.nomor] = k
    if (r() < 0.4) c.murojaah[s.nomor] = { tingkat: Math.floor(r() * 5), jatuhTempo: `2027-0${1 + Math.floor(r() * 9)}-15`, terakhir: `2026-12-${10 + Math.floor(r() * 20)}` }
  }
  return c
}
const KOSONG: Catatan = { kemajuan: {}, murojaah: {}, taman: [] }
const anak = (nama: string, isi: Catatan = KOSONG, bulu: Bawaan['bulu'] = 'kunyit'): Bawaan => ({ nama, bulu, ...isi })
const h = (tingkat: number, terakhir: string, jatuhTempo = '2027-01-10') => ({ tingkat, terakhir, jatuhTempo })
const HP_BARU = rapikanKeluarga(undefined)
const isi = (teks: string) => {
  const b = bacaKode(teks)
  if ('salah' in b) throw new Error(b.salah)
  return b.anak
}

describe('kode', () => {
  it('300 keluarga acak kembali persis sama', () => {
    const r = dadu(7)
    for (let i = 0; i < 300; i++) {
      const asal = Array.from({ length: 1 + Math.floor(r() * MAKS_ANAK) }, (_, n) => anak(['', 'Aisyah', 'Umar bin Hadi', 'Zaïd 🐦', 'نور', 'O’Neil'][n], catatanAcak(r), SEMUA_BULU[n])).map((a, n) => ({ ...a, rupa: ([undefined, 'putri', 'putra'] as const)[(i + n) % 3] }))
      expect(isi(buatKode(asal))).toEqual(asal)
    }
  })

  it('hanya memakai huruf besar, angka, dan tanda hubung, dan cukup pendek untuk dikirim', () => {
    const penuh = catatanAcak(() => 0.3)
    const kode = buatKode(SEMUA_BULU.map((b, i) => anak(`Nama anak ke-${i}`, penuh, b)))
    expect(kode).toMatch(/^UNTAI2-[0-9A-Z]+-SELESAI$/)
    expect(kode.length).toBeLessThan(3000)
    expect(buatKode([anak('Aisyah', penuh)]).length).toBeLessThan(560)
  })

  it('terbaca dari pesan utuh, dari terusan, dengan baris terpotong, dan dengan huruf kecil', () => {
    const asal = [anak('Aisyah', catatanAcak(dadu(1)))]
    const kode = buatKode(asal)
    const pesan = susunPesan(['Aisyah'], '27 Desember 2026', kode)
    for (const t of [pesan, `[27/12 21.10] Bunda: ${pesan}\n[27/12 21.11] Bunda: sudah ya`, ...[7, 29, 30, 31, 32].map((n) => kode.replace(new RegExp(`.{${n}}`, 'g'), '$&\n')), kode.toLowerCase()]) expect(isi(t)).toEqual(asal)
  })

  it('pesan yang terpotong di mana pun, atau berubah satu huruf, tidak pernah diterima', () => {
    const kode = buatKode([anak('Aisyah', catatanAcak(dadu(2))), anak('Umar', catatanAcak(dadu(3)))])
    for (let n = 0; n < kode.length; n++) expect(bacaKode(kode.slice(0, n))).toHaveProperty('salah')
    for (let n = 7; n < kode.length - 8; n++) {
      const lain = kode[n] === 'A' ? 'B' : 'A'
      const rusak = bacaKode(kode.slice(0, n) + lain + kode.slice(n + 1))
      // Bit pengisi di huruf terakhir tidak membawa data, jadi hanya huruf itu yang boleh berbeda.
      if (n < kode.length - 9) expect(rusak).toHaveProperty('salah')
    }
  })

  it('kode dari versi 1 (sebelum ada taman) tetap terbaca', () => {
    expect(isi('UNTAI1-088GCGB9EDWP2T01E81G2W01D430A00000G400000825AVB1E80Q000200009K1RAF0G-SELESAI')).toEqual([
      { nama: 'Aisyah', bulu: 'secang', rupa: 'putri', kemajuan: { 114: { tirukan: { 1: 'mandiri', 2: 'mandiri' }, hafalan: { 1: 'dibantu', 6: 'mandiri' } } }, murojaah: { 114: h(2, '2026-12-28', '2027-01-04') }, taman: [] },
      { nama: 'Umar', bulu: 'daun', rupa: undefined, kemajuan: { 112: { sambung: { 2: 'mandiri' } } }, murojaah: {}, taman: [] },
    ])
  })

  it('menjelaskan kalau bukan kode, dan kalau kodenya dari versi yang lebih baru', () => {
    expect(bacaKode('Assalamualaikum, buka Untai ya')).toEqual({ salah: expect.stringContaining('Belum ada kode') })
    expect(bacaKode('UNTAI3-ABC-SELESAI')).toEqual({ salah: expect.stringContaining('versi Untai yang lebih baru') })
    expect(bacaKode('UNTAI2--SELESAI')).toEqual({ salah: expect.stringContaining('tidak lengkap') })
  })
})

describe('gabung', () => {
  const milik = (isi: Record<number, Catatan>) => (id: number) => isi[id] ?? KOSONG
  const DUA: Keluarga = { daftar: [{ id: 1, nama: 'Aisyah', bulu: 'secang' }, { id: 2, nama: 'Umar', bulu: 'daun' }], aktif: 2 }

  it('HP baru: isinya menjadi sama dengan HP lama, tanpa menyisakan anak kosong', () => {
    const c = catatanAcak(dadu(4))
    const g = gabung(HP_BARU, milik({}), [anak('Aisyah', c, 'secang'), anak('Umar', KOSONG, 'kunyit')])
    expect(g.keluarga).toEqual({ daftar: [{ id: 1, nama: 'Aisyah', bulu: 'secang' }, { id: 2, nama: 'Umar', bulu: 'kunyit' }], aktif: 1 })
    expect(g.hasil[0]).toMatchObject({ id: 1, digabung: false, catatan: c })
  })

  it('satu anak tanpa nama juga bisa dipindahkan', () => {
    const c = catatanAcak(dadu(5))
    const g = gabung(HP_BARU, milik({}), [anak('', c)])
    expect(g.keluarga).toEqual(HP_BARU)
    expect(g.hasil).toEqual([{ id: 1, nama: 'Anak 1', bulu: 'kunyit', digabung: false, catatan: c }])
  })

  it('anak tanpa nama yang sudah punya kemajuan tidak ditimpa', () => {
    const g = gabung(HP_BARU, milik({ 1: catatanAcak(dadu(6)) }), [anak('Aisyah', KOSONG, 'kunyit')])
    expect(g.keluarga.daftar).toEqual([HP_BARU.daftar[0], { id: 2, nama: 'Aisyah', bulu: 'secang' }])
    expect(g.hasil.map((x) => x.id)).toEqual([2])
  })

  it('nama yang sama digabung: hasil terbaik dan setoran terakhir yang dipakai', () => {
    const sini: Catatan = {
      kemajuan: { 114: { hafalan: { 1: 'mandiri', 2: 'dibantu' } } },
      murojaah: { 114: h(3, '2026-12-20'), 113: h(1, '2026-12-25'), 112: h(0, '2026-12-25') },
      taman: ['kincir', 'balon'],
    }
    const sana: Catatan = {
      kemajuan: { 114: { hafalan: { 1: 'dibantu', 2: 'mandiri', 3: 'dibantu' }, sambung: { 2: 'mandiri' } }, 108: { tirukan: { 1: 'mandiri' } } },
      murojaah: { 114: h(0, '2026-12-26'), 113: h(2, '2026-12-01'), 112: h(2, '2026-12-25') },
      taman: ['balon', 'ikan'],
    }
    const g = gabung(DUA, milik({ 1: sini }), [anak('AISYAH', sana, 'laut')])
    expect(g.keluarga).toEqual({ ...DUA, aktif: 1 })
    expect(g.hasil[0]).toMatchObject({ id: 1, nama: 'Aisyah', bulu: 'secang', digabung: true })
    expect(g.hasil[0].catatan).toEqual({
      kemajuan: { 114: { hafalan: { 1: 'mandiri', 2: 'mandiri', 3: 'dibantu' }, sambung: { 2: 'mandiri' } }, 108: { tirukan: { 1: 'mandiri' } }, 113: {}, 112: {} },
      murojaah: { 114: h(0, '2026-12-26'), 113: h(1, '2026-12-25'), 112: h(2, '2026-12-25') },
      taman: ['kincir', 'balon', 'ikan'],
    })
  })

  it('kode yang sama ditempel dua kali tidak mengubah apa-apa, dan arah penggabungan tidak berpengaruh', () => {
    const r = dadu(8)
    for (let i = 0; i < 50; i++) {
      const [a, b] = [catatanAcak(r), catatanAcak(r)]
      const satu = gabung(DUA, milik({ 1: a }), [anak('Aisyah', b)]).hasil[0].catatan
      expect(gabung(DUA, milik({ 1: satu }), [anak('Aisyah', b)]).hasil[0].catatan).toEqual(satu)
      const balik = gabung(DUA, milik({ 1: b }), [anak('Aisyah', a)]).hasil[0].catatan
      expect(balik.kemajuan).toEqual(satu.kemajuan)
      expect([...balik.taman].sort()).toEqual([...satu.taman].sort())
      for (const n of Object.keys(satu.murojaah)) expect(balik.murojaah[+n]).toMatchObject({ terakhir: satu.murojaah[+n].terakhir, tingkat: satu.murojaah[+n].tingkat })
    }
  })

  it('kalau HP penuh, yang tidak muat disebutkan dan yang lain tetap masuk', () => {
    let k = DUA
    for (const n of ['Hana', 'Zaid', 'Salman']) k = tambahAnak(k, n, SEMUA_BULU.find((b) => !k.daftar.some((a) => a.bulu === b))!)
    const g = gabung(k, milik({}), [anak('Fathir'), anak('Maryam'), anak('umar')])
    expect(g.keluarga.daftar).toHaveLength(MAKS_ANAK)
    expect(new Set(g.keluarga.daftar.map((a) => a.bulu)).size).toBe(MAKS_ANAK)
    expect(g.tidakMuat).toEqual(['Maryam'])
    expect(g.hasil.map((x) => [x.nama, x.digabung])).toEqual([['Fathir', false], ['Umar', true]])
  })
})

it('ringkas', () => {
  expect(ringkas(KOSONG)).toBe('belum ada latihan')
  expect(ringkas({ kemajuan: { 114: { tirukan: { 1: 'mandiri' } }, 113: { tirukan: { 1: 'mandiri' } }, 112: {} }, murojaah: { 114: h(0, '2026-12-27') }, taman: [] })).toBe('1 surah disetor, 1 surah sedang dilatih')
})
