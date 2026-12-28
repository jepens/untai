// Membuat gambar panduan untuk keluarga penguji: docs/uji-keluarga/panduan-iphone.png dan panduan-android.png.
// Pakai: npm run panduan. Kalau nama aplikasinya berubah, ganti NAMA lalu jalankan lagi.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createElement as e } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const NAMA = 'Untai'
const [LEBAR, TINGGI] = [1080, 2160]

// Tokohnya diambil dari aplikasi, jadi gambarnya selalu sama dengan yang dilihat anak.
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const muat = (berkas) => vite.environments.ssr.runner.import(berkas)
const [{ Putri, Putra, Bunda, Ayah }, { Hewan }, { Matahari }] = await Promise.all(['Orang', 'Hewan', 'Langit'].map((n) => muat(`/src/tokoh/${n}.tsx`)))
const gambar = (komponen, sifat = {}) => renderToStaticMarkup(e(komponen, sifat))

const ikon = `<span class="ikon">${readFileSync('public/ikon.svg', 'utf8').replace(/<\?xml.*?\?>/, '')}</span>`
const garis = (isi) => `<svg class="simbol" viewBox="0 0 48 48" aria-hidden="true">${isi}</svg>`
const tautan = garis('<path d="M6 10a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H20L9 44V34a5 5 0 0 1-3-5z" fill="#d9f2c4"/><path d="M21 22a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-1.500 1.500M26 16a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l1.500-1.500"/>')
const bagikan = garis('<path d="M16 20h-5v23h26V20h-5M24 31V6M15 14l9-9 9 9"/>')
const tambah = garis('<rect x="7" y="7" width="34" height="34" rx="8"/><path d="M24 16v16M16 24h16"/>')
const saklar = '<span class="saklar"></span>'
const tombol = (t) => `<span class="tombolnya">${t}</span>`

const PANDUAN = {
  iphone: {
    judul: `Memasang ${NAMA} di iPhone`,
    langkah: [
      ['Buka link dari kami di <b>Safari</b>. Jangan bermain dulu.', tautan],
      ['Ketuk <b>Bagikan</b>. Kalau tidak terlihat, ketuk dulu tombol menu di samping alamat.', bagikan],
      ['Gulir ke bawah, lalu ketuk <b>Tambah ke Layar Utama</b>.', tambah],
      ['Nyalakan <b>Buka sebagai App Web</b>, lalu ketuk <b>Tambah</b>.', saklar],
      [`Tutup Safari. Buka ${NAMA} dari ikonnya, baru mulai bermain.`, ikon],
    ],
    pesan: 'Selalu buka dari ikon ini, ya. Kemajuan di Safari bisa tidak ikut ke sini.',
    tokoh: [gambar(Bunda, { gaya: 'melambai', raut: 'senang' }), gambar(Hewan, { siapa: 'kelinci', raut: 'senang' })],
  },
  android: {
    judul: `Memasang ${NAMA} di HP Android`,
    langkah: [
      ['Buka link dari kami di <b>Chrome</b>.', tautan],
      ['Pilih tokoh anak, lalu ketuk <b>Ayah Bunda</b> di kanan atas.', `<span class="berdua">${gambar(Putri, { bulu: 'secang', kepala: true })}${gambar(Putra, { bulu: 'daun', kepala: true })}</span>`],
      [`Gulir ke "Ikon di layar utama", lalu ketuk <b>Pasang ${NAMA}</b>.<small>Tombolnya belum ada? Tunggu setengah menit, atau ketuk titik tiga di Chrome, lalu Instal.</small>`, tombol(`Pasang ${NAMA}`)],
      ['Ikuti petunjuk di layar sampai ikonnya muncul.', tambah],
      [`Tutup Chrome. Mulai sekarang, buka ${NAMA} dari ikonnya.`, ikon],
    ],
    pesan: 'Sudah terpasang? Sekarang giliran anak yang bermain!',
    tokoh: [gambar(Ayah, { gaya: 'melambai', raut: 'senang' }), gambar(Hewan, { siapa: 'kucing', raut: 'senang' })],
  },
}

const huruf = (tebal) => `@font-face { font-family: Andika; font-weight: ${tebal}; src: url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/andika/files/andika-latin-${tebal}-normal.woff2`).toString('base64')}) format('woff2'); }`
const halaman = ({ judul, langkah, pesan, tokoh }) => `<!doctype html><html lang="id"><meta charset="utf-8"><title>${judul}</title><style>
${huruf(400)}${huruf(700)}
${readFileSync('src/gaya.css', 'utf8')}
*, *::before, *::after { animation: none !important; }
html, body { width: ${LEBAR}px; height: ${TINGGI}px; margin: 0; overflow: hidden; }
body { position: relative; display: grid; grid-template-rows: auto 1fr auto; background: linear-gradient(#a9dcff, #e4f3ff 45%, #d9f2c4 82%); font: 400 43px/1.32 Andika; color: var(--nila); }
body > header { display: grid; grid-template-columns: 170px 1fr; align-items: center; gap: 34px; padding: 64px 60px 34px; }
h1 { margin: 0; font-size: 66px; line-height: 1.12; text-wrap: balance; }
body > .surya { position: absolute; left: auto; right: 34px; top: 24px; width: 130px; }
.ikon svg { display: block; width: 170px; height: 170px; border-radius: 38px; }
body > ol { position: relative; list-style: none; display: grid; align-content: space-evenly; gap: 20px; margin: 0; padding: 0 48px; }
body > ol li { display: grid; grid-template-columns: 84px 1fr 200px; align-items: center; gap: 28px; min-height: 212px; padding: 24px 28px; border-radius: 44px; background: #fff; box-shadow: 0 10px 0 var(--tepi); }
body > ol i { display: grid; place-items: center; width: 84px; height: 84px; border-radius: 50%; background: var(--tepi); font: 700 50px/1 Andika; }
body > ol small { display: block; margin-top: 10px; font-size: 35px; line-height: 1.3; }
.contohnya { display: grid; place-items: center; }
.contohnya .ikon svg { width: 150px; height: 150px; border-radius: 34px; }
.simbol { width: 136px; fill: none; stroke: var(--nila); stroke-width: 3.600; stroke-linecap: round; stroke-linejoin: round; }
.saklar { position: relative; width: 158px; height: 92px; border-radius: 46px; background: #37b45c; } .saklar::after { content: ''; position: absolute; right: 8px; top: 8px; width: 76px; height: 76px; border-radius: 50%; background: #fff; }
.tombolnya { padding: 20px 14px; border-radius: 44px; background: var(--kunyit); box-shadow: 0 7px 0 #c98306; font: 700 38px/1.15 Andika; text-align: center; }
.berdua { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; width: 200px; } .berdua svg { width: 100%; }
body > footer { position: relative; display: grid; grid-template-columns: 215px 1fr 200px; align-items: end; gap: 18px; padding: 34px 48px 40px; background: var(--padang); }
body > footer svg { display: block; width: 100%; }
body > footer p { position: relative; align-self: center; margin: 0; padding: 26px 32px; border-radius: 40px; background: #fff; font-weight: 700; font-size: 42px; text-wrap: balance; }
</style>
${gambar(Matahari, { className: 'surya' })}
<header>${ikon}<h1>${judul}</h1></header>
<ol>${langkah.map(([teks, contoh], i) => `<li style="--tepi:${['#ffc93c', '#f58ab0', '#6fd0e4', '#8bd3a0', '#c3a3f0'][i]}"><i>${i + 1}</i><div>${teks}</div><span class="contohnya">${contoh}</span></li>`).join('')}</ol>
<footer>${tokoh[0]}<p>${pesan}</p>${tokoh[1]}</footer></html>`

const PERAMBAN = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p))
if (!PERAMBAN) throw new Error('Butuh Chrome atau Edge untuk membuat gambar. Isi alamatnya di variabel CHROME.')
const map = mkdtempSync(join(tmpdir(), 'untai-panduan-'))
try {
  for (const [nama, isi] of Object.entries(PANDUAN)) {
    const html = join(map, `${nama}.html`)
    writeFileSync(html, halaman(isi))
    execFileSync(PERAMBAN, ['--headless', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(map, 'profil')}`, `--window-size=${LEBAR},${TINGGI}`, `--screenshot=${resolve(`docs/uji-keluarga/panduan-${nama}.png`)}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 60_000 })
    console.log(`docs/uji-keluarga/panduan-${nama}.png siap.`)
  }
} finally {
  await vite.close()
  rmSync(map, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
