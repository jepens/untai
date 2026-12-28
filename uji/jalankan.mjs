// Menjalankan uji di Chrome sungguhan terhadap hasil build.
//   npm run uji                   semua uji
//   npm run uji -- alur anak      uji tertentu, dengan keluaran lengkap
//   URL_UJI=http://... npm run uji   menguji alamat lain, misalnya wadah Docker, tanpa build
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { build, preview } from 'vite'

// Yang paling lama didahulukan. Paling banyak dua sekaligus: tiga sudah dicoba, hasilnya lebih lambat dan uji suara jadi goyah.
const SEMUA = ['ukuran 1', 'ukuran 2', 'taman3d', 'luring', 'hadiah', 'tokoh', 'hening', 'alur', 'anak', 'pindah', 'panduan', 'tenang']
const [SEKALIGUS, BATAS] = [2, 120_000]
const diminta = process.argv.slice(2)
const kenal = new Set([...SEMUA.map((n) => n.split(' ')[0]), 'beban'])
const asing = diminta.filter((n) => !kenal.has(n))
if (asing.length) {
  console.error(`Tidak ada uji bernama ${asing.join(', ')}. Yang ada: ${[...kenal].join(', ')}.`)
  process.exit(1)
}
const antrean = diminta.length ? diminta.flatMap((n) => (n === 'beban' ? n : SEMUA.filter((s) => s.split(' ')[0] === n))) : [...SEMUA]

let server
let url = process.env.URL_UJI
if (!url) {
  const outDir = 'node_modules/.tmp/uji'
  await build({ logLevel: 'error', build: { outDir, emptyOutDir: true } })
  server = await preview({ logLevel: 'error', build: { outDir }, preview: { port: 5198, open: false } })
  url = server.resolvedUrls.local[0]
}

const jalankan = (uji) =>
  new Promise((selesai) => {
    const [nama, ...sisa] = uji.split(' ')
    const mulai = Date.now()
    const anak = spawn(process.execPath, [fileURLToPath(new URL(`${nama}.mjs`, import.meta.url)), ...sisa], { env: { ...process.env, URL_UJI: url }, timeout: BATAS })
    let keluaran = ''
    for (const s of [anak.stdout, anak.stderr]) s.setEncoding('utf8').on('data', (t) => (keluaran += t))
    anak.on('close', (kode, sinyal) => {
      const baris = keluaran.split('\n').filter((b) => b.trim())
      const lulus = baris.filter((b) => b.startsWith('LULUS')).length
      // Uji yang berhenti sebelum memeriksa apa pun tidak boleh dianggap lulus.
      const ok = kode === 0 && (lulus > 0 || nama === 'beban')
      const status = !ok ? 'GAGAL' : nama === 'beban' ? 'DIUKUR' : `LULUS  ${String(lulus).padStart(2)} pemeriksaan`
      console.log(`${uji.padEnd(9)} ${status}  ${((Date.now() - mulai) / 1000).toFixed(0)} detik${sinyal ? `  dihentikan, lebih dari ${BATAS / 1000} detik` : ''}`)
      for (const b of baris) if (diminta.length || !b.startsWith('LULUS')) console.log(`       ${b}`)
      selesai({ ok, lulus })
    })
  })

const hasil = []
try {
  await Promise.all(Array.from({ length: antrean.includes('beban') ? 1 : SEKALIGUS }, async () => {
    while (antrean.length) hasil.push(await jalankan(antrean.shift()))
  }))
} finally {
  await server?.close()
}
const buruk = hasil.filter((h) => !h.ok).length
const jumlah = hasil.reduce((j, h) => j + h.lulus, 0)
if (jumlah || buruk) console.log(`\n${jumlah} pemeriksaan lulus${buruk ? `, ${buruk} uji GAGAL` : ''}.`)
process.exitCode = buruk ? 1 : 0
