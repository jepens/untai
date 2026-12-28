// Alat bersama untuk semua uji di folder ini. Jalankan lewat `npm run uji`, bukan langsung.
import { readdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
if (!process.env.URL_UJI) throw new Error('Jalankan lewat: npm run uji -- <nama uji>')
export const url = process.env.URL_UJI
const SURAH = new URL('../src/data/surah/', import.meta.url)
/** Isi satu surah, langsung dari data aplikasi. */
export const data = (n) => JSON.parse(readFileSync(new URL(`${n}.json`, SURAH), 'utf8'))
/** Jumlah ayat tiap surah yang ada di aplikasi: { 1: 7, 105: 5, ... } */
export const JUMLAH_AYAT = Object.fromEntries(readdirSync(SURAH).map((f) => parseInt(f)).map((n) => [n, data(n).ayat.length]))
export const inti = (t) => t.replace(/[\u06D6-\u06DC]/g, '').trim()
export const mulai = () => chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }), headless: true, args: ['--autoplay-policy=no-user-gesture-required'] })
const penuh = (n, d = 1) => Object.fromEntries(Array.from({ length: n - d + 1 }, (_, i) => [i + d, 'mandiri']))
/** Tanggal n hari dari sekarang, dengan bentuk yang dipakai aplikasi: 2026-12-28 */
export const hari = (n) => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const tuntas = (n) => ({ tirukan: penuh(n), lengkapi: penuh(n), bayangan: penuh(n), hafalan: penuh(n), sambung: penuh(n, 2) })
export const CONTOH = {
  'untai:kemajuan:1': tuntas(7), 'untai:kemajuan:114': { ...tuntas(6), hafalan: { ...penuh(6), 4: 'dibantu', 5: 'dibantu' } }, 'untai:kemajuan:113': { tirukan: penuh(5), lengkapi: penuh(5), bayangan: { 1: 'mandiri', 2: 'dibantu', 3: 'mandiri' } }, 'untai:kemajuan:112': { tirukan: penuh(4) },
  'untai:murojaah': { 1: { tingkat: 1, jatuhTempo: hari(3), terakhir: hari(0) }, 114: { tingkat: 0, jatuhTempo: hari(0), terakhir: hari(-1) } }, 'untai:terakhir': { surah: 113, latihan: 'bayangan' },
}
/** Membuka layar tertentu langsung lewat riwayat browser. */
export async function buka(b, viewport, { isi = {}, layar, skala = 1, atur, tanpaSuara = true, baru = false, pembuka = baru, luring = false, tanpa3d = false } = {}) {
  // Simpanan offline hanya dipasang untuk uji yang memerlukannya. Tanpa itu tiap halaman mengunduh seluruh aplikasi sekali lagi.
  const c = await b.newContext({ viewport, deviceScaleFactor: skala, hasTouch: true, serviceWorkers: luring ? 'allow' : 'block' })
  if (tanpaSuara) await c.route('**/*quranicaudio*/**', (r) => r.fulfill({ status: 404 }))
  // HP tanpa kartu grafis yang layak: taman 2D yang tampil.
  if (tanpa3d) await c.addInitScript(() => { const asli = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (jenis, ...a) { return jenis === 'webgl2' ? null : asli.call(this, jenis, ...a) } })
  // Panduan tampil setiap kali aplikasi dibuka. Kecuali itu yang diuji, tombol mulainya langsung ditekan begitu muncul.
  if (!pembuka) await c.addInitScript(() => new MutationObserver(() => document.querySelector('.pembuka .penutup-panduan .tombol')?.click()).observe(document, { childList: true, subtree: true }))
  if (atur) await atur(c)
  const p = await c.newPage(); p.setDefaultTimeout(10000); p.galat = []
  p.on('console', (m) => m.type() === 'error' && !/404|ERR_FAILED/.test(m.text()) && p.galat.push(m.text())); p.on('pageerror', (e) => p.galat.push(e.message))
  await p.goto(url, { timeout: 20000 })
  // Anak yang belum memilih tokoh akan melihat layar kenalan. Kecuali itu yang diuji, tokohnya sudah dipilih.
  if (!baru) { const k = isi['untai:anak'] ?? { daftar: [{ id: 1, nama: '', bulu: 'kunyit' }], aktif: 1 }; isi = { ...isi, 'untai:anak': { ...k, daftar: k.daftar.map((a, i) => ({ rupa: i % 2 ? 'putra' : 'putri', ...a })) } } }
  await p.evaluate(([isi, layar]) => { for (const [k, v] of Object.entries(isi)) localStorage.setItem(k, JSON.stringify(v)); if (layar) history.pushState(layar, '') }, [isi, layar])
  await p.reload(); await p.evaluate(async () => { await Promise.all([document.fonts.load('500 32px "Scheherazade New"', 'بِسْمِ'), document.fonts.load('400 18px Andika'), document.fonts.load('700 18px Andika')]); await document.fonts.ready }); await p.waitForTimeout(250)
  return p
}
/** Taman kosong, ada hadiah, hadiah hari ini sudah dibuka, dan penuh. */
export const SEMUA_HIASAN = ['balon', 'kincir', 'semangka', 'kereta', 'bungamatahari', 'katak', 'pesawat', 'pohonapel', 'sepeda', 'ikan', 'tenda', 'tulip', 'perahu', 'merpati', 'landak', 'payung', 'lentera', 'nanas', 'roket', 'rumahpohon', 'stroberi', 'ketupat', 'capung', 'kaktus']
export const KEADAAN_TAMAN = { kosong: {}, kado: { 'untai:riwayat': { [hari(0)]: { ayat: 7, bantu: 0, detik: 1 } }, 'untai:taman': SEMUA_HIASAN.filter((n) => !['kincir', 'bungamatahari', 'pohonapel', 'rumahpohon'].includes(n)) }, sudah: { 'untai:riwayat': { [hari(0)]: { ayat: 7, bantu: 0, detik: 1, hadiah: true } }, 'untai:taman': ['balon'] }, penuh: { 'untai:taman': SEMUA_HIASAN } }
/** Yang tidak muat di layar: [geser ke samping, geser ke bawah, tombol dan tulisan yang terpotong]. Hiasan yang bergoyang dihentikan di titik terjauhnya. */
export const takMuat = (p, taman) => p.evaluate((taman) => { for (const a of document.getAnimations()) if (a.effect.getComputedTiming().iterations === Infinity) { a.pause(); a.currentTime = a.effect.getComputedTiming().duration / 2 } const luar = [...document.querySelectorAll(taman ? 'main button, main .ucapan, main .atas p, .isi-taman' : '.papan button, .langit button strong, .ajakan *')].filter((e) => e.checkVisibility()).map((e) => [e, e.getBoundingClientRect()]).filter(([e, x]) => x.left < -0.5 || x.right > innerWidth + 0.5 || x.top < -0.5 || x.bottom > innerHeight + 0.5 || e.scrollWidth > e.clientWidth + 1).map(([e]) => e.textContent || e.getAttribute('aria-label') || e.className); return [document.documentElement.scrollWidth - innerWidth, taman ? document.documentElement.scrollHeight - innerHeight : 0, luar.join('|')] }, taman)
