import { MAKS_ANAK, SEMUA_BULU, SEMUA_RUPA, buluKosong, rapiNama, sebutAnak, type Bulu, type Keluarga, type Rupa } from './anak'
import { URUTAN, type Kemajuan } from './latihan'
import { JEDA, selisihHari, tambahHari, type Hafalan } from './murojaah'
import type { Hasil } from './susun'
import { SEMUA_HIASAN, type NamaHiasan } from './taman'

/**
 * Kode untuk membawa kemajuan ke HP lain lewat pesan biasa, tanpa server.
 * Isinya biner yang ditulis dengan huruf besar dan angka saja, supaya tidak diubah WhatsApp (_ dan * dianggap format teks).
 * Versi 1 belum membawa isi taman. Kode dari versi lama bisa saja baru ditempel berbulan-bulan kemudian: kalau susunannya berubah, naikkan VERSI dan tetap baca yang lama.
 */
const VERSI = 2
const HURUF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const HARI_NOL = '2026-01-01'
const HASIL: (Hasil | undefined)[] = [undefined, 'mandiri', 'dibantu']

export type Catatan = { kemajuan: Record<number, Kemajuan>; murojaah: Record<number, Hafalan>; taman: NamaHiasan[] }
export type Bawaan = Catatan & { nama: string; bulu: Bulu; rupa?: Rupa }

const nomorAyat = (k: Kemajuan) => URUTAN.flatMap((l) => Object.keys(k[l] ?? {}).map(Number))
const adaIsi = (k: Kemajuan | undefined) => !!k && nomorAyat(k).length > 0
const surahBerisi = ({ kemajuan, murojaah }: Catatan) =>
  [...new Set([...Object.keys(kemajuan).filter((n) => adaIsi(kemajuan[+n])), ...Object.keys(murojaah)].map(Number))].sort((a, b) => a - b)

/** CRC-32, supaya pesan yang terpotong atau berubah ketahuan sebelum dipakai. */
function sidik(isi: number[]): number {
  let c = ~0
  for (const x of isi) {
    c ^= x
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0)
  }
  return ~c >>> 0
}
const empat = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
const dua = (n: number) => [(n >> 8) & 255, n & 255]

function keHuruf(isi: number[]): string {
  let hasil = '', sisa = 0, bit = 0
  for (const x of isi) {
    sisa = (sisa << 8) | x
    for (bit += 8; bit >= 5; bit -= 5) hasil += HURUF[(sisa >> (bit - 5)) & 31]
    sisa &= (1 << bit) - 1
  }
  return bit ? hasil + HURUF[(sisa << (5 - bit)) & 31] : hasil
}

function dariHuruf(kode: string): number[] | undefined {
  const isi: number[] = []
  let sisa = 0, bit = 0
  for (const h of kode) {
    const n = HURUF.indexOf(h)
    if (n < 0) return undefined
    sisa = (sisa << 5) | n
    bit += 5
    if (bit >= 8) isi.push((sisa >> (bit -= 8)) & 255)
    sisa &= (1 << bit) - 1
  }
  return isi
}

export function buatKode(anak: Bawaan[]): string {
  const isi = [anak.length]
  for (const a of anak) {
    const nama = [...new TextEncoder().encode(a.nama)]
    const surah = surahBerisi(a)
    // Satu angka untuk warna (4 bit bawah) dan tokoh (4 bit atas, 0 berarti belum memilih).
    const rupa = a.rupa ? SEMUA_RUPA.indexOf(a.rupa) + 1 : 0
    isi.push(SEMUA_BULU.indexOf(a.bulu) | (rupa << 4), nama.length, ...nama, surah.length)
    for (const n of surah) {
      const h = a.murojaah[n]
      isi.push(n, h ? h.tingkat + 1 : 0)
      if (h) isi.push(...dua(selisihHari(HARI_NOL, h.jatuhTempo)), ...dua(selisihHari(HARI_NOL, h.terakhir)))
      const k = a.kemajuan[n] ?? {}
      const ayat = Math.max(0, ...nomorAyat(k))
      isi.push(ayat)
      // Dua bit untuk tiap ayat di tiap latihan.
      const rapat = URUTAN.flatMap((l) => Array.from({ length: ayat }, (_, i) => Math.max(0, HASIL.indexOf(k[l]?.[i + 1]))))
      for (let i = 0; i < rapat.length; i += 4) isi.push(rapat[i] | ((rapat[i + 1] ?? 0) << 2) | ((rapat[i + 2] ?? 0) << 4) | ((rapat[i + 3] ?? 0) << 6))
    }
    isi.push(a.taman.length, ...a.taman.map((n) => SEMUA_HIASAN.indexOf(n)))
  }
  return `UNTAI${VERSI}-${keHuruf([...isi, ...empat(sidik(isi))])}-SELESAI`
}

function urai(isi: number[], versi: number): Bawaan[] {
  let i = 0
  const satu = () => {
    if (i >= isi.length) throw new Error('kode habis')
    return isi[i++]
  }
  const hari = () => tambahHari(HARI_NOL, satu() * 256 + satu())
  const anak = Array.from({ length: satu() }, () => {
    const tokoh = satu()
    const bulu = SEMUA_BULU[tokoh & 15] ?? SEMUA_BULU[0]
    const rupa: Rupa | undefined = SEMUA_RUPA[(tokoh >> 4) - 1]
    const nama = rapiNama(new TextDecoder().decode(Uint8Array.from({ length: satu() }, satu)))
    const a: Bawaan = { nama, bulu, rupa, kemajuan: {}, murojaah: {}, taman: [] }
    for (let s = satu(); s > 0; s--) {
      const nomor = satu()
      const tingkat = satu()
      if (tingkat) a.murojaah[nomor] = { tingkat: Math.min(tingkat, JEDA.length) - 1, jatuhTempo: hari(), terakhir: hari() }
      const ayat = satu()
      const rapat = Array.from({ length: Math.ceil((ayat * URUTAN.length) / 4) }, satu)
      const k: Kemajuan = {}
      URUTAN.forEach((l, li) => {
        for (let n = 0; n < ayat; n++) {
          const ke = li * ayat + n
          const hasil = HASIL[(rapat[ke >> 2] >> ((ke & 3) * 2)) & 3]
          if (hasil) (k[l] ??= {})[n + 1] = hasil
        }
      })
      if (adaIsi(k)) a.kemajuan[nomor] = k
    }
    if (versi > 1) a.taman = Array.from({ length: satu() }, satu).flatMap((n) => SEMUA_HIASAN[n] ?? [])
    return a
  })
  if (i !== isi.length || !anak.length) throw new Error('kode berlebih')
  return anak
}

/** Mencari kode di dalam pesan yang ditempel. Kata-kata lain di sekitarnya diabaikan. */
export function bacaKode(teks: string): { anak: Bawaan[] } | { salah: string } {
  const temu = /UNTAI(\d+)-([0-9A-Z\s]*)(-\s*S\s*E\s*L\s*E\s*S\s*A\s*I)?/i.exec(teks)
  if (!temu) return { salah: 'Belum ada kode Untai di sini. Salin seluruh pesan dari HP lama, lalu tempel lagi.' }
  const versi = Number(temu[1])
  if (versi > VERSI) return { salah: 'Kode ini dibuat oleh versi Untai yang lebih baru. Perbarui Untai di HP ini dulu.' }
  const terpotong = { salah: 'Kodenya tidak lengkap. Salin seluruh pesan dari HP lama, sampai kata SELESAI.' }
  const isi = temu[3] && dariHuruf(temu[2].toUpperCase().replace(/\s/g, ''))
  if (!isi || isi.length < 5) return terpotong
  const data = isi.slice(0, -4)
  if (sidik(data) !== isi.slice(-4).reduce((n, x) => n * 256 + x, 0)) return terpotong
  try {
    return { anak: urai(data, versi) }
  } catch {
    return terpotong
  }
}

/** Kemajuan tidak pernah mundur karena digabung: hasil yang lebih baik yang dipakai. */
function gabungKemajuan(a: Kemajuan = {}, b: Kemajuan = {}): Kemajuan {
  const k: Kemajuan = {}
  for (const l of URUTAN)
    for (const [n, hasil] of [...Object.entries(a[l] ?? {}), ...Object.entries(b[l] ?? {})])
      if ((k[l] ??= {})[+n] !== 'mandiri') k[l][+n] = hasil
  return k
}

/** Setoran terakhir yang berlaku. Di hari yang sama, yang jaraknya lebih jauh. */
const gabungHafalan = (a: Hafalan | undefined, b: Hafalan | undefined) =>
  !a || !b ? (a ?? b)! : b.terakhir > a.terakhir || (b.terakhir === a.terakhir && b.tingkat > a.tingkat) ? b : a

function gabungCatatan(a: Catatan, b: Catatan): Catatan {
  const semua = [...new Set([...surahBerisi(a), ...surahBerisi(b)])]
  return {
    kemajuan: Object.fromEntries(semua.map((n) => [n, gabungKemajuan(a.kemajuan[n], b.kemajuan[n])])),
    murojaah: Object.fromEntries(semua.filter((n) => a.murojaah[n] ?? b.murojaah[n]).map((n) => [n, gabungHafalan(a.murojaah[n], b.murojaah[n])])),
    taman: [...new Set([...a.taman, ...b.taman])],
  }
}

export type Gabungan = {
  keluarga: Keluarga
  hasil: { id: number; nama: string; bulu: Bulu; rupa?: Rupa; digabung: boolean; catatan: Catatan }[]
  /** Nama anak yang tidak kebagian tempat, karena HP ini sudah penuh. */
  tidakMuat: string[]
}

/**
 * Menghitung hasil penggabungan tanpa menyimpan apa pun, supaya bisa ditunjukkan dulu ke orang tua.
 * Anak dengan nama yang sama digabung, yang lain ditambahkan. Menempel kode yang sama dua kali tidak mengubah apa-apa.
 */
export function gabung(keluarga: Keluarga, milik: (id: number) => Catatan, bawaan: Bawaan[]): Gabungan {
  let { daftar } = keluarga
  // HP baru berisi satu anak tanpa nama dan tanpa catatan. Tempatnya dipakai, bukan ditinggalkan sebagai anak kosong.
  let kosong = daftar.find((a) => !a.nama && !surahBerisi(milik(a.id)).length)?.id
  const hasil: Gabungan['hasil'] = []
  const tidakMuat: string[] = []
  for (const b of bawaan) {
    const sama = daftar.find((a) => a.id !== kosong && a.nama.toLowerCase() === b.nama.toLowerCase() && !hasil.some((h) => h.id === a.id))
    if (sama) {
      hasil.push({ id: sama.id, nama: sebutAnak(sama), bulu: sama.bulu, rupa: sama.rupa, digabung: true, catatan: gabungCatatan(milik(sama.id), b) })
      continue
    }
    if (kosong === undefined && daftar.length >= MAKS_ANAK) {
      tidakMuat.push(b.nama || 'Anak tanpa nama')
      continue
    }
    const id = kosong ?? Math.max(...daftar.map((a) => a.id)) + 1
    const bebas = buluKosong({ ...keluarga, daftar }, id)
    const baru = { id, nama: b.nama, bulu: bebas.includes(b.bulu) ? b.bulu : bebas[0], rupa: b.rupa ?? daftar.find((a) => a.id === kosong)?.rupa }
    daftar = kosong === undefined ? [...daftar, baru] : daftar.map((a) => (a.id === id ? baru : a))
    kosong = undefined
    hasil.push({ id, nama: sebutAnak(baru), bulu: baru.bulu, rupa: baru.rupa, digabung: false, catatan: { kemajuan: b.kemajuan, murojaah: b.murojaah, taman: b.taman } })
  }
  return { keluarga: { daftar, aktif: hasil[0]?.id ?? keluarga.aktif }, hasil, tidakMuat }
}

export function ringkas(c: Catatan): string {
  const disetor = Object.keys(c.murojaah).length
  const dilatih = surahBerisi(c).length - disetor
  return [disetor && `${disetor} surah disetor`, dilatih && `${dilatih} surah sedang dilatih`].filter(Boolean).join(', ') || 'belum ada latihan'
}
export const kosongkah = (c: Catatan) => !surahBerisi(c).length

export const susunPesan = (nama: string[], tanggal: string, kode: string) =>
  `Kemajuan hafalan di Untai: ${nama.join(', ')} (${tanggal}).

Cara memakainya di HP baru:
1. Salin seluruh pesan ini.
2. Buka Untai, tekan Ayah Bunda, lalu Terima dari HP lain.
3. Tempel pesannya.

${kode}`
