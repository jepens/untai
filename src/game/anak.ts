/** Tiap anak punya burung manyar dengan warna sendiri, supaya yang belum bisa membaca pun mengenali miliknya. */
export const BULU = {
  kunyit: { sebut: 'Kuning', kepala: '#f7b718', badan: '#f3cf6b' },
  secang: { sebut: 'Merah', kepala: '#e0476d', badan: '#f3a3b6' },
  daun: { sebut: 'Hijau', kepala: '#2f9e68', badan: '#9fd9b8' },
  laut: { sebut: 'Biru', kepala: '#3f7fd6', badan: '#a9cbf4' },
  manggis: { sebut: 'Ungu', kepala: '#8a55c4', badan: '#cfb3ec' },
  kapas: { sebut: 'Putih', kepala: '#ffffff', badan: '#dfe7f3' },
} as const
export type Bulu = keyof typeof BULU
/** Dipasang di halaman untuk anak yang aktif, atau di satu burung saja. */
export const warnaBulu = (bulu: Bulu) => ({ '--kepala': BULU[bulu].kepala, '--badan': BULU[bulu].badan })
/** Urutannya tersimpan di dalam kode pindah HP (pindah.ts). Warna baru ditambahkan di akhir. */
export const SEMUA_BULU = Object.keys(BULU) as Bulu[]

/** Tokoh yang dipilih anak. Kosong kalau belum pernah memilih. Urutannya ikut tersimpan di kode pindah HP. */
export const SEMUA_RUPA = ['putri', 'putra'] as const
export type Rupa = (typeof SEMUA_RUPA)[number]
export const SEBUT_RUPA: Record<Rupa, string> = { putri: 'Perempuan', putra: 'Laki-laki' }

export type Anak = { id: number; nama: string; bulu: Bulu; rupa?: Rupa }
export type Keluarga = { daftar: Anak[]; aktif: number }

/** Satu warna untuk satu anak, jadi jumlahnya mengikuti jumlah warna. */
export const MAKS_ANAK = SEMUA_BULU.length
export const MAKS_NAMA = 16

/** Anak pertama boleh belum bernama: nama baru perlu kalau anaknya lebih dari satu. */
const PERTAMA: Anak = { id: 1, nama: '', bulu: 'kunyit' }
export const sebutAnak = (a: Anak) => a.nama || `Anak ${a.id}`
export const anakAktif = (k: Keluarga) => k.daftar.find((a) => a.id === k.aktif) ?? k.daftar[0]
export const buluKosong = (k: Keluarga, kecuali?: number) =>
  SEMUA_BULU.filter((b) => !k.daftar.some((a) => a.bulu === b && a.id !== kecuali))

export const rapiNama = (nama: string) => nama.trim().replace(/\s+/g, ' ').slice(0, MAKS_NAMA).trim()

/** Isi penyimpanan bisa rusak atau dari versi lain, jadi hanya yang utuh yang dipakai. */
export function rapikanKeluarga(isi: unknown): Keluarga {
  const { daftar, aktif } = (isi ?? {}) as Partial<Keluarga>
  const utuh: Anak[] = []
  for (const a of Array.isArray(daftar) ? daftar : []) {
    if (!Number.isInteger(a?.id) || a.id < 1 || typeof a.nama !== 'string' || utuh.some((x) => x.id === a.id)) continue
    const bebas = SEMUA_BULU.filter((b) => !utuh.some((x) => x.bulu === b))
    const rupa = SEMUA_RUPA.find((r) => r === a.rupa)
    if (bebas.length) utuh.push({ id: a.id, nama: rapiNama(a.nama), bulu: bebas.includes(a.bulu) ? a.bulu : bebas[0], ...(rupa && { rupa }) })
  }
  if (!utuh.length) utuh.push(PERTAMA)
  return { daftar: utuh, aktif: utuh.find((a) => a.id === aktif)?.id ?? utuh[0].id }
}

/** Pesan untuk orang tua kalau namanya belum bisa dipakai, atau undefined kalau sudah benar. */
export function salahNama(k: Keluarga, nama: string, id?: number): string | undefined {
  const baru = rapiNama(nama)
  if (!baru) return 'Tulis dulu nama panggilannya.'
  if (k.daftar.some((a) => a.id !== id && sebutAnak(a).toLowerCase() === baru.toLowerCase())) return 'Nama ini sudah dipakai. Tulis nama lain supaya tidak tertukar.'
}

/** Anak baru langsung menjadi yang aktif. */
export function tambahAnak(k: Keluarga, nama: string, bulu: Bulu, rupa?: Rupa): Keluarga {
  if (k.daftar.length >= MAKS_ANAK) return k
  const id = Math.max(...k.daftar.map((a) => a.id)) + 1
  return { daftar: [...k.daftar, { id, nama: rapiNama(nama), bulu, rupa }], aktif: id }
}

export const ubahAnak = (k: Keluarga, id: number, nama: string, bulu: Bulu, rupa?: Rupa): Keluarga => ({
  ...k,
  daftar: k.daftar.map((a) => (a.id === id ? { id, nama: rapiNama(nama), bulu, rupa } : a)),
})

export function hapusAnak(k: Keluarga, id: number): Keluarga {
  const daftar = k.daftar.filter((a) => a.id !== id)
  if (!daftar.length) return k
  return { daftar, aktif: k.aktif === id ? daftar[0].id : k.aktif }
}
