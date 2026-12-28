/** tanda: waqaf atau rukuk sesudah kata. awal: nun kecil sebelum kata, dibaca hanya kalau disambung dari ayat sebelumnya. */
export type Kata = { teks: string; tanda?: string; awal?: string }
export type Ayat = { nomor: number; kata: Kata[]; arti: string }
export type Surah = { nomor: number; nama: string; arab: string; artiNama: string; ayat: Ayat[] }

/** Susun ayat punya dua tahap. bayangan: kata tampak samar. hafalan: untaian kosong dan ada kata pengecoh. */
export type Tahap = 'bayangan' | 'hafalan'
export type Hasil = 'mandiri' | 'dibantu'

export type Keping = { id: number; teks: string; terpakai: boolean }
/** Satu mesin untuk Susun, Lengkapi, dan Sambung: pilih keping yang benar, satu per satu. */
export type Putaran = {
  /** Yang harus dipilih, berurutan: kata, atau satu ayat utuh di permainan Sambung. */
  target: string[]
  /** Letak tiap target di dalam ayat. Kata di luar daftar ini sudah terpasang sejak awal. */
  lubang: number[]
  keping: Keping[]
  /** Jumlah target yang sudah terpilih, sekaligus indeks target berikutnya. */
  posisi: number
  salah: number
  salahBeruntun: number
  /** Id keping yang sedang ditunjukkan sebagai jawaban. */
  petunjuk: number | null
  jumlahBantuan: number
}

/** Setelah salah sebanyak ini di kata yang sama, jawabannya ditunjukkan. Anak tidak dibiarkan buntu. */
export const BATAS_SALAH = 2

/** Kata tanpa tanda waqaf. "النَّاسِ" dan "النَّاسِۙ" adalah kata yang sama bagi anak. */
export const intiKata = (teks: string) => teks.replace(/[\u06D6-\u06DC]/g, '').trim()

/**
 * Kerangka huruf tanpa harakat dan alif. Kata berkerangka sama, seperti "مِنْ" dan "مِنَ" atau "مَا" dan "مَآ",
 * terlalu mirip untuk dijadikan pengecoh: anak akan merasa pilihannya sudah benar.
 */
export const kerangka = (teks: string) =>
  teks.normalize('NFD').replace(/\p{M}/gu, '').replace(/[\u06D6-\u06DC\u06E5\u06E6\u0621\u0627\u0640\u0671]/g, '').trim()

function kocok<T>(isi: T[], acak: () => number): T[] {
  const hasil = [...isi]
  for (let i = hasil.length - 1; i > 0; i--) {
    const j = Math.floor(acak() * (i + 1))
    ;[hasil[i], hasil[j]] = [hasil[j], hasil[i]]
  }
  return hasil
}

function pilihPengecoh(surah: Surah, ayat: Ayat, jumlah: number, acak: () => number): string[] {
  const sudahAda = new Set(ayat.kata.map((k) => kerangka(k.teks)))
  const calon: string[] = []
  for (const k of surah.ayat.flatMap((a) => a.kata)) {
    const inti = kerangka(k.teks)
    if (sudahAda.has(inti)) continue
    sudahAda.add(inti)
    calon.push(k.teks)
  }
  return kocok(calon, acak).slice(0, jumlah)
}

const putaranBaru = (target: string[], lubang: number[], pengecoh: string[], acak: () => number): Putaran => ({
  target,
  lubang,
  keping: kocok([...target, ...pengecoh], acak).map((teks, id) => ({ id, teks, terpakai: false })),
  posisi: 0,
  salah: 0,
  salahBeruntun: 0,
  petunjuk: null,
  jumlahBantuan: 0,
})

/** Susun ayat: semua kata dilepas dari untaian. */
export function buatPutaran(surah: Surah, ayat: Ayat, tahap: Tahap, acak: () => number = Math.random): Putaran {
  const target = ayat.kata.map((k) => k.teks)
  // Ayat dua kata tetap perlu pilihan, jadi tahap bayangan memakai paling sedikit tiga keping.
  const jumlahPengecoh = tahap === 'hafalan' ? 2 : Math.max(0, 3 - target.length)
  return putaranBaru(target, target.map((_, i) => i), pilihPengecoh(surah, ayat, jumlahPengecoh, acak), acak)
}

/** Lengkapi kata: satu sampai tiga kata hilang, sisanya tetap terbaca. */
export function buatLengkapi(surah: Surah, ayat: Ayat, acak: () => number = Math.random): Putaran {
  const n = ayat.kata.length
  const jumlah = n <= 3 ? 1 : n <= 6 ? 2 : 3
  const lubang = kocok(ayat.kata.map((_, i) => i), acak).slice(0, jumlah).sort((a, b) => a - b)
  return putaranBaru(lubang.map((i) => ayat.kata[i].teks), lubang, pilihPengecoh(surah, ayat, 2, acak), acak)
}

export const teksAyat = (a: Ayat) => a.kata.map((k) => k.teks).join(' ')

/** Salah satu ayat adalah ayat yang lain ditambah beberapa kata di depan atau di belakangnya. */
export function kembar(a: string, b: string) {
  const [x, y] = [a, b].map((t) => ` ${t.split(' ').map(kerangka).join(' ')} `)
  return x.includes(y) || y.includes(x)
}

/**
 * Sambung ayat: pilih ayat sesudah ayat ke-`indeks`. `lain` dipakai kalau surahnya terlalu pendek untuk tiga pilihan.
 * Al-Kafirun ayat 3 dan 5 berbunyi sama, jadi ayat 4 dan 6 sama-sama benar sebagai sambungannya.
 * Pilihan yang juga benar seperti itu tidak boleh muncul sebagai pengecoh.
 * Begitu pula ayat yang memuat jawabannya atau termuat di dalamnya, seperti At-Takasur 3 dan 4: bedanya hanya satu kata.
 */
export function buatSambung(surah: Surah, indeks: number, lain: Ayat[] = [], acak: () => number = Math.random): Putaran {
  const inti = (a: Ayat) => intiKata(teksAyat(a))
  const soal = inti(surah.ayat[indeks])
  const berikut = surah.ayat[indeks + 1]
  const terlarang = new Set([soal, inti(berikut)])
  surah.ayat.forEach((a, i) => {
    if (i > 0 && inti(surah.ayat[i - 1]) === soal) terlarang.add(inti(a))
  })
  const ambil = (ayat: Ayat[], jumlah: number) => {
    const hasil: string[] = []
    for (const a of kocok(ayat, acak)) {
      if (hasil.length >= jumlah) break
      if (terlarang.has(inti(a)) || kembar(teksAyat(a), teksAyat(berikut))) continue
      terlarang.add(inti(a))
      hasil.push(teksAyat(a))
    }
    return hasil
  }
  const pengecoh = ambil(surah.ayat, 2)
  if (pengecoh.length < 2) pengecoh.push(...ambil(lain, 2 - pengecoh.length))
  return putaranBaru([teksAyat(berikut)], [0], pengecoh, acak)
}

export const selesai = (p: Putaran) => p.posisi >= p.target.length

export const hasilPutaran = (p: Putaran): Hasil => (p.salah === 0 && p.jumlahBantuan === 0 ? 'mandiri' : 'dibantu')

export function mintaBantuan(p: Putaran): Putaran {
  if (selesai(p) || p.petunjuk !== null) return p
  const cari = intiKata(p.target[p.posisi])
  const keping = p.keping.find((k) => !k.terpakai && intiKata(k.teks) === cari)
  return keping ? { ...p, petunjuk: keping.id, jumlahBantuan: p.jumlahBantuan + 1 } : p
}

export function pilihKeping(p: Putaran, id: number): { putaran: Putaran; benar: boolean } {
  const keping = p.keping.find((k) => k.id === id)
  if (!keping || keping.terpakai || selesai(p)) return { putaran: p, benar: false }

  if (intiKata(keping.teks) === intiKata(p.target[p.posisi])) {
    return {
      benar: true,
      putaran: {
        ...p,
        keping: p.keping.map((k) => (k.id === id ? { ...k, terpakai: true } : k)),
        posisi: p.posisi + 1,
        salahBeruntun: 0,
        petunjuk: null,
      },
    }
  }

  const salah = { ...p, salah: p.salah + 1, salahBeruntun: p.salahBeruntun + 1 }
  return { benar: false, putaran: salah.salahBeruntun >= BATAS_SALAH ? mintaBantuan(salah) : salah }
}
