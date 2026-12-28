// Membuat lembar periksa untuk ustadz: docs/lembar-periksa-ustadz.pdf, siap cetak atau dikirim lewat WhatsApp.
// Pakai: npm run lembar. Teks ayatnya diambil dari data aplikasi, tidak ada yang diketik ulang.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const URUTAN = [1, 114, 113, 112, 111, 110, 109, 108, 107, 106, 105, 104, 103, 102, 101]
const SURAH = URUTAN.map((n) => JSON.parse(readFileSync(`src/data/surah/${n}.json`, 'utf8')))
const BASMALAH = SURAH[0].ayat[0].kata.map((k) => k.teks).join(' ')
const TEMAN = { 1: 'Kucing, taman rumah', 114: 'Kelinci, kebun wortel', 113: 'Ayam jago, peternakan saat subuh', 112: 'Domba, padang bukit', 111: 'Kura-kura, pantai', 110: 'Jerapah, savana', 109: 'Burung hantu, hutan malam', 108: 'Bebek, kolam teratai', 107: 'Panda, hutan bambu', 106: 'Unta, gurun', 105: 'Gajah, rimba', 104: 'Singa, kebun bunga matahari', 103: 'Pinguin, tanah bersalju', 102: 'Koala, kebun lavender', 101: 'Rusa, hutan musim gugur' }

const huruf = (paket, berkas) => `url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${paket}/files/${berkas}.woff2`).toString('base64')}) format('woff2')`
const kotak = (teks) => `<span class="pilih"><i></i>${teks}</span>`
const arab = (n) => n.toLocaleString('ar-EG')

// ---- A: teks dan pemotongan kata ----
const kata = (k) => `${k.awal ? `<em>${k.awal}</em>` : ''}<b>${k.teks}</b>${k.tanda ? `<em>${k.tanda}</em>` : ''}`
const bagianSurah = SURAH.map(
  (s, i) => `
  <section class="surah">
    <h3><span>A${i + 1}. ${s.nama}</span><span class="arab">${s.arab}</span></h3>
    ${s.nomor === 1 ? '' : `<p class="arab basmalah">${BASMALAH}</p>`}
    ${s.ayat
      .map(
        (a) => `<div class="ayat"><span class="nomor">${a.nomor}</span><div><p class="arab kata" dir="rtl">${a.kata.slice(0, -1).map(kata).join('')}<span>${kata(a.kata.at(-1))}<u>${arab(a.nomor)}</u></span></p><p class="arti">${a.arti}</p></div>${kotak('Benar')}</div>`,
      )
      .join('')}
    <p class="catatan">Catatan ${s.nama}:</p>
  </section>`,
).join('')

// ---- B sampai D: pertanyaan ----
const berdiri = SURAH.flatMap((s) => s.ayat.flatMap((a) => a.kata.filter((k) => k.tanda).map((k) => ({ di: `${s.nama} ${a.nomor}`, ...k }))))
const adaRukuk = (t) => t.includes('\u08D6') || t.includes('ࣖ')
const contoh = (daftar) => daftar.map((k) => `<span class="contoh"><span class="arab">${k.teks}<em> ${k.tanda}</em></span>${k.di}</span>`).join('')
const waqaf = berdiri.filter((k) => !adaRukuk(k.tanda))
const rukuk = berdiri.filter((k) => adaRukuk(k.tanda))
if (!waqaf.length || !rukuk.length) throw new Error('Tanda waqaf atau rukuk yang berdiri sendiri tidak ditemukan di data')

const NUN = SURAH.find((s) => s.nomor === 104).ayat[1].kata[0]
if (!NUN.awal) throw new Error('Nun kecil di awal Al-Humazah 2 tidak ditemukan di data')

const tanya = (huruf, isi) =>
  isi
    .map(
      ([judul, teks, tambahan = ''], i) =>
        `<div class="tanya"><h4>${huruf}${i + 1}. ${judul}</h4><p>${teks}</p>${tambahan}<p class="jawab">${kotak('Setuju')}${kotak('Perlu diubah menjadi:')}<span class="garis"></span></p></div>`,
    )
    .join('')

const B = tanya('B', [
  ['Tanda waqaf yang berdiri sendiri', 'Di layar Setor, tanda ini tampil kecil berwarna merah di samping katanya. Di permainan tanda ini tidak tampil.', `<p>${contoh(waqaf)}</p>`],
  ['Tanda rukuk di akhir surah', `Sama seperti B1. Ada di ${rukuk.length} tempat, misalnya:`, `<p>${contoh(rukuk.slice(0, 3))}</p>`],
  ['Tanda waqaf yang menempel di kata', 'Tanda yang menempel tetap ikut di kepingan kata saat permainan, walaupun katanya sedang terpisah dari ayatnya.', `<p>${contoh([{ teks: SURAH[1].ayat[0].kata.at(-1).teks, tanda: '', di: 'An-Nas 1' }])}</p>`],
  ['Basmalah', 'Di Al-Fatihah basmalah dihitung sebagai ayat 1 dan ikut dilatih. Di surah lain basmalah hanya ditampilkan di atas teks lengkap, tidak ikut dilatih.'],
  ['Nun kecil di awal Al-Humazah 2', 'Di layar Setor, nun kecil ini tampil seperti di mushaf. Di permainan tidak tampil, karena hanya dibaca kalau disambung dari ayat 1.', `<p>${contoh([{ teks: `${NUN.awal}${NUN.teks}`, tanda: '', di: 'Al-Humazah 2' }])}</p>`],
])
const C = tanya('C', [
  ['Urutan surah', `${SURAH.map((s) => s.nama).join(', ')}. Anak boleh memilih surah mana pun lebih dulu.`],
  ['Lima latihan', 'Menirukan bacaan, melengkapi kata yang hilang, menyusun kata dengan melihat ayatnya, menyusun dari hafalan, lalu menyambung ayat. Setelah itu anak setor bacaan ke orang tua.'],
  ['Ayat yang belum lengkap di layar', 'Selama permainan, ayat tampil sebagian karena katanya sedang disusun. Kata yang salah tidak pernah masuk ke susunan, jadi ayat tidak pernah tampil dengan urutan keliru.'],
  ['Kata pengecoh', 'Pilihan jawaban yang salah diambil dari ayat lain. Kata yang hampir kembar, misalnya hanya berbeda harakat akhir, tidak dipakai sebagai pengecoh. Begitu pula ayat yang hanya berbeda satu kata dengan jawabannya, seperti At-Takasur 3 dan 4.'],
  ['Jarak murojaah', 'Setelah lancar, surah diulang 1, 3, 7, 14, lalu 30 hari kemudian. Kalau belum lancar, diulang besok.'],
  ['Penilaian oleh orang tua', 'Orang tua yang menyimak dan menekan "Lancar" atau "Perlu diulang". Aplikasi tidak menilai bacaan dan tidak merekam suara anak.'],
  ['Bacaan contoh', 'Sementara memakai Mahmoud Khalil Al-Husary, versi pengajaran (Muallim). Kalau Ustadz punya saran qari lain, tuliskan di sini.'],
])
const D = tanya('D', [
  ['Tokoh berwajah', 'Hewan, anak, Ayah, Bunda, dan benda seperti matahari digambar dengan wajah. Tokoh tidak menutupi teks ayat dan tidak pernah mengucapkan ayat.'],
  ['Saat ayat dibacakan', 'Semua tokoh dan hiasan berhenti bergerak, dan tidak ada bunyi lain.'],
  ['Hewan dan tempat untuk tiap surah', 'Sekadar teman bermain, bukan gambaran isi surahnya. Beri tahu kalau ada yang kurang pantas.', `<ul class="teman">${SURAH.map((s) => `<li><strong>${s.nama}</strong> ${TEMAN[s.nomor]}</li>`).join('')}</ul>`],
  ['Efek suara', 'Ketukan kayu saat memilih kata, kicau burung, dan suara hewan. Tidak ada musik atau nyanyian, dan bisa dimatikan.'],
  ['Hadiah', 'Setelah berlatih 6 ayat atau setor satu surah, anak memilih satu hiasan untuk tamannya, paling banyak sekali sehari. Tidak ada undian, papan peringkat, atau hukuman kalau tidak berlatih.'],
  ['Ucapan di aplikasi', '"Assalamualaikum", "Masyaallah, kamu bisa sendiri", "Alhamdulillah, ayat ini selesai", dan "Tidak apa-apa, kita ulangi lagi".'],
  ['Adab sebelum mulai', 'Saat ini belum ada anjuran seperti berwudu atau membaca taawuz sebelum berlatih. Kalau perlu ditambahkan, tuliskan kalimatnya.'],
  ['Taman hadiah tiga dimensi', 'Isi taman sekarang tampak seperti boneka kecil yang bisa dilihat dari segala arah: anak, hewan, hiasan berwajah, dan sebuah masjid. Tidak ada ayat di layar ini. Beri tahu kalau ada yang kurang pantas.'],
])

const isi = `<!doctype html><html lang="id"><meta charset="utf-8"><title>Lembar periksa Untai</title><style>
@font-face{font-family:Andika;src:${huruf('andika', 'andika-latin-400-normal')}}
@font-face{font-family:Andika;font-weight:700;src:${huruf('andika', 'andika-latin-700-normal')}}
@font-face{font-family:Arab;src:${huruf('scheherazade-new', 'scheherazade-new-arabic-500-normal')}}
@page{size:A4;margin:15mm 15mm 17mm;@bottom-left{content:"Lembar periksa Untai";font:8pt Andika;color:#555}@bottom-right{content:"Halaman " counter(page) " dari " counter(pages);font:8pt Andika;color:#555}}
*{box-sizing:border-box;margin:0;padding:0}
body{font:10.5pt/1.45 Andika;color:#111}
h1{font-size:22pt;line-height:1.2}h2{margin:9mm 0 3mm;padding-bottom:1.5mm;border-bottom:2px solid #1b2a63;color:#1b2a63;font-size:15pt;break-after:avoid}
.baru{break-before:page;margin-top:0}
.isian{display:flex;gap:8mm;margin:5mm 0}.isian span{flex:1;border-bottom:1px solid #111;padding-bottom:1mm}
ol,.teman{padding-left:6mm}li{margin:1mm 0}.teman li{margin:.6mm 0}
.arab{font:500 21pt/1.9 Arab;direction:rtl}
.surah{margin-bottom:7mm}
h3{display:flex;justify-content:space-between;align-items:center;font-size:12.5pt;color:#1b2a63;break-after:avoid}
.basmalah{text-align:center;break-after:avoid}
.ayat{display:grid;grid-template-columns:7mm 1fr 19mm;gap:3mm;align-items:center;padding:1.5mm 0;border-top:1px solid #bbb;break-inside:avoid}
.nomor{font-weight:700;text-align:center}
.kata{display:flex;flex-wrap:wrap;gap:1.6mm;align-items:center}.kata b{font-weight:500;padding:0 2.4mm;border:1px solid #777;border-radius:2.5mm}.kata span{display:inline-flex;gap:1.6mm;align-items:center}.kata u{text-decoration:none;font-size:15pt;color:#555}
em{font-style:normal;color:#c01f47}.kata em{font-size:15pt}
.arti{margin-top:1mm;font-size:9pt;line-height:1.35;color:#333}
.pilih{display:inline-flex;align-items:center;gap:2mm;margin-right:6mm;white-space:nowrap}.pilih i{width:4.4mm;height:4.4mm;border:1.4px solid #111;border-radius:.8mm}.ayat .pilih{margin:0;font-size:9pt}
.catatan{min-height:15mm;margin-top:1mm;padding-top:1.5mm;border-top:1px solid #bbb;border-bottom:1px solid #111;font-size:9pt;color:#333;break-before:avoid;break-inside:avoid}
.tanya{padding:2.5mm 0 3mm;border-bottom:1px solid #bbb;break-inside:avoid}h4{font-size:11pt}
.jawab{display:flex;align-items:end;margin-top:3mm}.garis{flex:1;height:5mm;border-bottom:1px solid #111}
.contoh{display:inline-flex;align-items:center;gap:2mm;margin-right:9mm;font-size:9pt}
.teman{display:grid;grid:repeat(8,auto)/auto-flow 1fr;list-style:none;padding:0;margin-top:1.5mm;font-size:9.5pt}
.akhir{break-inside:avoid}.akhir p{margin:2.5mm 0}
</style><body>
<h1>Lembar periksa Untai</h1>
<p>Untai adalah aplikasi web hafalan surah pendek untuk anak usia 5–9 tahun. Mohon Ustadz memeriksa isinya sebelum dipakai anak-anak.</p>
<div class="isian"><span>Nama pemeriksa:</span><span>Tanggal:</span></div>
<h2>Cara mengisi</h2>
<ol>
<li>Bagian A: periksa teks tiap ayat. Satu kotak adalah satu kepingan kata di permainan. Centang "Benar", atau lingkari kata yang salah lalu tulis di baris catatan.</li>
<li>Bagian B sampai D: centang "Setuju", atau tuliskan perubahannya.</li>
<li>Kalau menjawab lewat WhatsApp, cukup sebut kodenya. Contoh: "A2 ayat 4, kata ke-3 salah harakat" atau "D4 setuju".</li>
</ol>
<p style="margin-top:3mm">Teks ayat dan terjemahan memakai standar Kementerian Agama yang diambil dari equran.id. Hurufnya sudah dicocokkan per kata dengan teks Tanzil oleh program, tetapi harakat, tanda baca, dan pemotongan katanya tetap perlu diperiksa manusia.</p>
<h2>A. Teks dan pemotongan kata</h2>${bagianSurah}
<h2 class="baru">B. Tanda baca</h2>${B}
<h2>C. Cara belajar</h2>${C}
<h2>D. Adab dan tampilan</h2>${D}
<div class="akhir"><h2>Kesimpulan</h2><p>${kotak('Boleh dipakai anak-anak')}</p><p>${kotak('Boleh dipakai setelah catatan di atas diperbaiki')}</p><p>${kotak('Perlu diperiksa ulang setelah diperbaiki')}</p><div class="isian" style="margin-top:16mm"><span>Tanda tangan:</span><span></span></div></div>
</body></html>`

const PERAMBAN = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p))
if (!PERAMBAN) throw new Error('Butuh Chrome atau Edge untuk membuat PDF. Isi alamatnya di variabel CHROME.')
const map = mkdtempSync(join(tmpdir(), 'untai-lembar-'))
const PDF = resolve('docs/lembar-periksa-ustadz.pdf')
try {
  const html = join(map, 'lembar.html')
  writeFileSync(html, isi)
  execFileSync(PERAMBAN, ['--headless', '--disable-gpu', `--user-data-dir=${join(map, 'profil')}`, '--no-pdf-header-footer', `--print-to-pdf=${PDF}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 60_000 })
  console.log(`docs/lembar-periksa-ustadz.pdf siap (${SURAH.length} surah, ${SURAH.reduce((j, s) => j + s.ayat.length, 0)} ayat).`)
} finally {
  rmSync(map, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
