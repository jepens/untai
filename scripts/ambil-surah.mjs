// Menyiapkan data surah: teks standar Kemenag (lewat equran.id), dicocokkan per kata dengan teks Tanzil.
// Pakai: npm run data -- 114 113 112
// Berhenti dengan galat kalau ada satu kata pun yang tidak cocok, supaya data keliru tidak pernah tersimpan.
import { mkdir, writeFile } from 'node:fs/promises'

const TANZIL = 'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true'
const ambil = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(45_000) })
  if (!r.ok) throw new Error(`${url} menjawab ${r.status}`)
  return r
}

// Tanda waqaf dan rukuk kadang ditulis terpisah oleh spasi. Tanda seperti itu bukan kata.
const adaHuruf = (t) => /[\u0621-\u063A\u0641-\u064A]/.test(t)

// Kerangka huruf tanpa harakat, tanda, alif, dan hamzah: bagian yang harus sama di kedua cara penulisan.
const kerangka = (t) =>
  t
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[\u0640\u06DD\u06DE\u06E5\u06E6\u06E9\u0671\u0622\u0623\u0625\u0627\u0621]/g, '')
    .replace(/[\u0649\u06CC]/g, '\u064A')

const NUN_KECIL = '\u06E8'

export function pecahKata(teks) {
  const kata = []
  for (const potong of teks.trim().split(/\s+/)) {
    // Tanda waqaf di depan kata (Al-Lahab 4) adalah milik kata sebelumnya, hanya spasinya yang salah tempat.
    const [, tanda, isi] = /^([\u06D6-\u06DC]*)(.*)$/su.exec(potong)
    if (tanda && kata.length) kata.at(-1).tanda = (kata.at(-1).tanda ?? '') + tanda
    // Nun kecil di awal ayat (Al-Humazah 2) hanya dibaca kalau disambung dari ayat sebelumnya, jadi dipisah dari katanya.
    if (isi.startsWith(NUN_KECIL)) kata.push({ awal: NUN_KECIL, teks: isi.slice(1) })
    else if (adaHuruf(isi)) kata.push({ teks: isi })
    else if (isi && kata.length) kata.at(-1).tanda = (kata.at(-1).tanda ?? '') + isi
  }
  return kata
}

const nomor = process.argv.slice(2).map(Number)
if (!nomor.length || nomor.some((n) => !(n >= 1 && n <= 114))) {
  console.error('Sebutkan nomor surah 1-114, contoh: npm run data -- 114')
  process.exit(1)
}

const [tanzilTeks, ...surah] = await Promise.all([
  ambil(TANZIL).then((r) => r.text()),
  ...nomor.map((n) => ambil(`https://equran.id/api/v2/surat/${n}`).then((r) => r.json())),
])
const tanzil = new Map(
  tanzilTeks.split('\n').flatMap((b) => {
    const m = /^(\d+)\|(\d+)\|(.+)$/.exec(b.trim())
    return m ? [[`${m[1]}:${m[2]}`, m[3].split(/\s+/)]] : []
  }),
)

await mkdir('src/data/surah', { recursive: true })
for (const { data } of surah) {
  const ayat = data.ayat.map((a) => {
    const kata = pecahKata(a.teksArab)
    let banding = tanzil.get(`${data.nomor}:${a.nomorAyat}`)
    // Tanzil menempelkan basmalah di ayat 1, kecuali Al-Fatihah (basmalah = ayat 1) dan At-Taubah (tanpa basmalah).
    if (a.nomorAyat === 1 && data.nomor !== 1 && data.nomor !== 9) banding = banding.slice(4)
    const cocok = kata.length === banding.length && kata.every((k, i) => kerangka(k.teks) === kerangka(banding[i]))
    if (!cocok) throw new Error(`${data.nomor}:${a.nomorAyat} tidak cocok: ${a.teksArab} / ${banding.join(' ')}`)
    return { nomor: a.nomorAyat, kata, arti: a.teksIndonesia.trim() }
  })
  if (ayat.length !== data.jumlahAyat) throw new Error(`Surah ${data.nomor}: jumlah ayat tidak sesuai`)
  const isi = { nomor: data.nomor, nama: data.namaLatin, arab: data.nama, artiNama: data.arti, ayat }
  await writeFile(`src/data/surah/${data.nomor}.json`, JSON.stringify(isi, null, 2) + '\n')
  console.log(`${data.namaLatin}: ${ayat.length} ayat, ${ayat.reduce((j, a) => j + a.kata.length, 0)} kata, cocok`)
}
