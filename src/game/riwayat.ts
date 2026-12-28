import { selisihHari, type Hari } from './murojaah'
import type { Hasil } from './susun'

/** Catatan latihan satu hari. Dasar untuk hadiah (taman.ts) dan laporan mingguan (laporan.ts). */
export type Sehari = {
  /** Berapa kali satu ayat diselesaikan, di latihan mana pun. */
  ayat: number
  /** Dari jumlah itu, yang selesai dengan bantuan. */
  bantu: number
  detik: number
  /** Nomor surah yang disetor hari itu: lancar atau perlu diulang. */
  setor?: Record<number, boolean>
  /** Hadiah hari itu sudah dibuka. */
  hadiah?: true
}
export type Riwayat = Record<Hari, Sehari>

const DISIMPAN = 60
/** HP yang ditinggal menyala di tengah ayat tidak dihitung sebagai latihan berjam-jam. */
const TERLAMA = 180
const SEPI: Sehari = { ayat: 0, bantu: 0, detik: 0 }

function ubah(r: Riwayat, hari: Hari, f: (h: Sehari) => Sehari): Riwayat {
  const baru = { ...r, [hari]: f(r[hari] ?? SEPI) }
  for (const h of Object.keys(baru)) if (selisihHari(h, hari) > DISIMPAN) delete baru[h]
  return baru
}

export const catatAyat = (r: Riwayat, hari: Hari, hasil: Hasil, detik: number) =>
  ubah(r, hari, (h) => ({ ...h, ayat: h.ayat + 1, bantu: h.bantu + (hasil === 'dibantu' ? 1 : 0), detik: h.detik + Math.min(Math.max(0, detik), TERLAMA) }))

/** lancar undefined: penilaiannya dibatalkan. */
export const catatSetor = (r: Riwayat, hari: Hari, surah: number, lancar: boolean | undefined) =>
  ubah(r, hari, (h) => {
    const setor = { ...h.setor }
    if (lancar === undefined) delete setor[surah]
    else setor[surah] = lancar
    return { ...h, setor }
  })

export const jumlahSetor = (h: Sehari | undefined) => Object.keys(h?.setor ?? {}).length
export const berlatih = (h: Sehari | undefined) => !!h && (h.ayat > 0 || jumlahSetor(h) > 0)
