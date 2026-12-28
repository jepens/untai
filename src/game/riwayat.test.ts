import { describe, expect, it } from 'vitest'
import { pekan, ringkasPekan, susunLaporan } from './laporan'
import { tambahHari } from './murojaah'
import { berlatih, catatAyat, catatSetor, type Riwayat } from './riwayat'
import { SEMUA_HIASAN, TARGET_AYAT, ambilHadiah, hadiahMenunggu, rapikanTaman, sisaAyat, tawaran, type NamaHiasan } from './taman'

const H = '2026-12-28'
const latihan = (r: Riwayat, hari: string, n: number, hasil: 'mandiri' | 'dibantu' = 'mandiri', detik = 30) => {
  for (let i = 0; i < n; i++) r = catatAyat(r, hari, hasil, detik)
  return r
}

describe('riwayat', () => {
  it('menghitung ayat, bantuan, dan waktu, tanpa mengubah riwayat lama', () => {
    const a = catatAyat({}, H, 'mandiri', 40)
    expect(catatAyat(a, H, 'dibantu', 20)).toEqual({ [H]: { ayat: 2, bantu: 1, detik: 60 } })
    expect(a[H].ayat).toBe(1)
  })
  it('HP yang ditinggal menyala dan jam HP yang mundur tidak merusak hitungan waktu', () => {
    expect(catatAyat({}, H, 'mandiri', 9000)[H].detik).toBe(180)
    expect(catatAyat({}, H, 'mandiri', -50)[H].detik).toBe(0)
  })
  it('hanya menyimpan 60 hari terakhir', () => {
    let r: Riwayat = {}
    for (let i = 200; i >= 0; i--) r = latihan(r, tambahHari(H, -i), 1)
    expect(Object.keys(r)).toHaveLength(61)
  })
  it('setoran yang dibatalkan kembali seperti semula', () => {
    const a = catatSetor(latihan({}, H, 2), H, 114, true)
    expect(berlatih(catatSetor({}, H, 114, false)[H])).toBe(true)
    expect(berlatih(catatSetor(catatSetor({}, H, 114, false), H, 114, undefined)[H])).toBe(false)
    expect(catatSetor(catatSetor(a, H, 113, false), H, 113, undefined)[H].setor).toEqual({ 114: true })
  })
})

describe('hadiah', () => {
  it('datang tepat di ayat ke-6, atau setelah satu setoran walaupun belum lancar', () => {
    expect(hadiahMenunggu(latihan({}, H, TARGET_AYAT - 1), [])).toBe(0)
    expect(sisaAyat(latihan({}, H, TARGET_AYAT - 1), [], H)).toBe(1)
    expect(hadiahMenunggu(latihan({}, H, TARGET_AYAT), [])).toBe(1)
    expect(hadiahMenunggu(catatSetor({}, H, 114, false), [])).toBe(1)
    expect(sisaAyat({}, [], H)).toBe(TARGET_AYAT)
  })
  it('paling banyak satu sehari, sebanyak apa pun latihannya', () => {
    const a = ambilHadiah(latihan({}, H, 40), [], 'kincir')!
    const lagi = catatSetor(latihan(a.riwayat, H, 40), H, 114, true)
    expect(a.taman).toEqual(['kincir'])
    expect(hadiahMenunggu(lagi, a.taman)).toBe(0)
    expect(sisaAyat(lagi, a.taman, H)).toBe(0)
    expect(ambilHadiah(lagi, a.taman, 'balon')).toBeUndefined()
  })
  it('yang belum dibuka menunggu, dan membukanya tidak menghabiskan hadiah hari ini', () => {
    let r = latihan(latihan(latihan({}, tambahHari(H, -9), 6), tambahHari(H, -2), 7), H, 3)
    let taman: NamaHiasan[] = []
    expect(hadiahMenunggu(r, taman)).toBe(2)
    ;({ riwayat: r, taman } = ambilHadiah(r, taman, 'balon')!)
    expect(r[tambahHari(H, -9)].hadiah).toBe(true)
    ;({ riwayat: r, taman } = ambilHadiah(r, taman, 'semangka')!)
    expect(hadiahMenunggu(r, taman)).toBe(0)
    expect(sisaAyat(r, taman, H)).toBe(3)
    expect(hadiahMenunggu(latihan(r, H, 3), taman)).toBe(1)
  })
  it('menawarkan tiga yang belum dimiliki, sampai semuanya terkumpul', () => {
    let taman: NamaHiasan[] = []
    for (let i = 0; i < SEMUA_HIASAN.length; i++) {
      const pilihan = tawaran(taman)
      expect(pilihan).toHaveLength(Math.min(3, SEMUA_HIASAN.length - i))
      expect(pilihan.some((p) => taman.includes(p))).toBe(false)
      taman = ambilHadiah(latihan({}, H, 6), taman, pilihan[i % pilihan.length])!.taman
    }
    expect(new Set(taman).size).toBe(SEMUA_HIASAN.length)
    expect(hadiahMenunggu(latihan({}, H, 6), taman)).toBe(0)
    expect(sisaAyat({}, taman, H)).toBe(0)
  })
  it('tidak menerima hiasan yang tidak ditawarkan atau tidak dikenal', () => {
    expect(ambilHadiah(latihan({}, H, 6), [], 'kaktus')).toBeUndefined()
    expect(rapikanTaman(['kincir', 'naga', 'kincir', 7])).toEqual(['kincir'])
    expect(rapikanTaman('kincir')).toEqual([])
  })
})

describe('laporan', () => {
  let r = latihan(latihan({}, tambahHari(H, -8), 4, 'mandiri', 60), H, 6, 'mandiri', 30)
  r = catatSetor(latihan(r, tambahHari(H, -3), 2, 'dibantu', 60), tambahHari(H, -3), 114, false)
  r = catatSetor(catatSetor(r, H, 114, true), H, 113, false)

  it('meringkas tujuh hari terakhir saja', () => {
    expect(pekan(r, H).map((p) => p.hari)).toEqual(['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28'])
    expect(ringkasPekan(r, H)).toEqual({ hari: 2, ayat: 8, bantu: 2, menit: 5, setor: [[114, true], [113, false]] })
  })
  it('isi pesannya lengkap, dan nama anak hanya ada kalau disertakan', () => {
    const isi = { riwayat: r, hari: H, lemah: [{ nama: 'Al-Lahab', ayat: [3, 4] }], hiasan: 5 }
    const pesan = susunLaporan(isi)
    expect(pesan.split('\n')).toEqual([
      'Laporan Untai, 22 Desember sampai 28 Desember 2026',
      '',
      'Berlatih: 2 dari 7 hari, sekitar 5 menit',
      'Pekan sebelumnya: 1 dari 7 hari, sekitar 4 menit',
      'Ayat diselesaikan: 8 kali, 2 dengan bantuan',
      'Disetor: An-Nas (lancar), Al-Falaq (perlu diulang)',
      'Masih dibantu: Al-Lahab ayat 3, 4',
      'Hiasan taman: 5 dari 24',
      '',
      'Catatan kami: ',
    ])
    expect(susunLaporan({ ...isi, nama: 'Aisyah' })).toContain('\nNama: Aisyah\n')
  })
  it('pekan yang kosong tetap bisa dilaporkan', () => {
    const pesan = susunLaporan({ riwayat: {}, hari: H, lemah: [], hiasan: 0 })
    expect(pesan).toContain('Berlatih: 0 dari 7 hari\n')
    expect(pesan).toContain('Disetor: belum ada')
    expect(pesan).not.toContain('Ayat diselesaikan')
  })
})
