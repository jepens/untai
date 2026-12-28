import { cariSurah } from '../data/daftar'
import { tambahHari, type Hari } from './murojaah'
import { berlatih, type Riwayat, type Sehari } from './riwayat'
import { SEMUA_HIASAN } from './taman'

/** Tujuh hari terakhir, hari ini paling akhir. */
export const pekan = (r: Riwayat, hari: Hari): { hari: Hari; isi: Sehari | undefined }[] =>
  Array.from({ length: 7 }, (_, i) => tambahHari(hari, i - 6)).map((h) => ({ hari: h, isi: r[h] }))

export function ringkasPekan(r: Riwayat, hari: Hari) {
  const isi = pekan(r, hari).flatMap((p) => (berlatih(p.isi) ? [p.isi!] : []))
  const jumlah = (f: (h: Sehari) => number) => isi.reduce((j, h) => j + f(h), 0)
  const detik = jumlah((h) => h.detik)
  // Surah yang disetor beberapa kali dalam sepekan disebut sekali, dengan penilaian terakhirnya.
  const setor = new Map(isi.flatMap((h) => Object.entries(h.setor ?? {})).map(([n, lancar]) => [Number(n), lancar]))
  return { hari: isi.length, ayat: jumlah((h) => h.ayat), bantu: jumlah((h) => h.bantu), menit: detik ? Math.max(1, Math.round(detik / 60)) : 0, setor: [...setor] }
}
export type RingkasanPekan = ReturnType<typeof ringkasPekan>

const lama = (r: RingkasanPekan) => `${r.hari} dari 7 hari${r.menit ? `, sekitar ${r.menit} menit` : ''}`
export const sebutSetor = (r: RingkasanPekan) =>
  r.setor.map(([n, lancar]) => `${cariSurah(n)?.nama ?? `surah ${n}`} (${lancar ? 'lancar' : 'perlu diulang'})`).join(', ')

const tanggal = (h: Hari, tahun?: 'numeric') => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: tahun, timeZone: 'UTC' }).format(Date.parse(`${h}T00:00:00Z`))

type Isi = { riwayat: Riwayat; hari: Hari; lemah: { nama: string; ayat: number[] }[]; hiasan: number; /** Hanya kalau orang tua memilih menyertakannya. */ nama?: string }

/** Pesan biasa yang dikirim sendiri oleh orang tua. Aplikasi ini tidak mengirim apa pun diam-diam. */
export function susunLaporan({ riwayat, hari, lemah, hiasan, nama }: Isi): string {
  const kini = ringkasPekan(riwayat, hari)
  const dulu = ringkasPekan(riwayat, tambahHari(hari, -7))
  return [
    `Laporan Untai, ${tanggal(tambahHari(hari, -6))} sampai ${tanggal(hari, 'numeric')}`,
    nama && `Nama: ${nama}`,
    '',
    `Berlatih: ${lama(kini)}`,
    `Pekan sebelumnya: ${lama(dulu)}`,
    kini.ayat > 0 && `Ayat diselesaikan: ${kini.ayat} kali, ${kini.bantu} dengan bantuan`,
    `Disetor: ${sebutSetor(kini) || 'belum ada'}`,
    lemah.length > 0 && `Masih dibantu: ${lemah.map((x) => `${x.nama} ayat ${x.ayat.join(', ')}`).join('; ')}`,
    `Hiasan taman: ${hiasan} dari ${SEMUA_HIASAN.length}`,
    '',
    'Catatan kami: ',
  ].filter((b) => typeof b === 'string').join('\n')
}
