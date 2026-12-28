/** Tanggal lokal "YYYY-MM-DD". Murojaah dihitung per hari kalender, bukan per 24 jam. */
export type Hari = string

export const hariIni = (d = new Date()): Hari =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const SEHARI = 86_400_000
const angka = (h: Hari) => Date.parse(`${h}T00:00:00Z`)
export const tambahHari = (h: Hari, n: number): Hari => new Date(angka(h) + n * SEHARI).toISOString().slice(0, 10)
export const selisihHari = (dari: Hari, ke: Hari) => Math.round((angka(ke) - angka(dari)) / SEHARI)

export const JEDA = [1, 3, 7, 14, 30]

export type Hafalan = { tingkat: number; jatuhTempo: Hari; terakhir: Hari }

/** undefined berarti surahnya belum masuk jadwal: masih perlu dilatih dulu. */
export function catatSetoran(lama: Hafalan | undefined, lancar: boolean, hari: Hari): Hafalan | undefined {
  if (!lama && !lancar) return undefined
  if (!lama || !lancar) return { tingkat: 0, jatuhTempo: tambahHari(hari, JEDA[0]), terakhir: hari }
  // Setoran sebelum waktunya tetap baik, tetapi tidak menaikkan jarak. Kalau tidak, lima kali setor sehari langsung jadi 30 hari.
  if (hari < lama.jatuhTempo) return { ...lama, terakhir: hari }
  const tingkat = Math.min(lama.tingkat + 1, JEDA.length - 1)
  return { tingkat, jatuhTempo: tambahHari(hari, JEDA[tingkat]), terakhir: hari }
}

export const waktunya = (h: Hafalan | undefined, hari: Hari) => !!h && h.jatuhTempo <= hari

export function sebutHari(tujuan: Hari, hari: Hari): string {
  const n = selisihHari(hari, tujuan)
  return n <= 0 ? 'hari ini' : n === 1 ? 'besok' : `${n} hari lagi`
}

export const tanggalPanjang = (h: Hari) =>
  new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(angka(h))
