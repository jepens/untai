// Taman 3D di Chrome sungguhan: hadiah, sentuhan, malam, hemat baterai, dan kapan harus mundur ke taman 2D.
// Bentuk, letak, dan arah kameranya diuji tanpa browser di src/taman3d/taman3d.test.ts.
import { mulai, buka, hari, takMuat, CONTOH, KEADAAN_TAMAN, SEMUA_HIASAN } from './alat.mjs'
const b = await mulai(); const V = { width: 360, height: 740 }, TAMAN = { nama: 'taman' }
const cek = (s, m) => { if (!s) throw new Error(m) }
const siap = (p) => p.locator('.kebun-3d.siap canvas').waitFor()
const datar = (p, timeout = 10000) => p.locator('svg.kebun, .kebun-gulir svg').first().waitFor({ timeout })
const tekan = (p, name) => p.getByRole('button', { name, exact: true }).click()
const taman = (isi = {}, atur = {}) => buka(b, atur.V ?? V, { isi, layar: TAMAN, ...atur })
/** Gambar kanvasnya saja, tanpa tulisan di atasnya. */
const potret = async (p) => (await p.locator('.kebun-bingkai').screenshot()).toString('base64')
/** Menghitung berapa kali halaman meminta gambar baru. */
const hitungGambar = (c) => c.addInitScript(() => { const asli = window.requestAnimationFrame; window.gambar = 0; window.requestAnimationFrame = (f) => { window.gambar++; return asli.call(window, f) } })
const gambarSelama = (p, ms) => p.evaluate(async (ms) => { const a = window.gambar; await new Promise((r) => setTimeout(r, ms)); return window.gambar - a }, ms)
/** Hadiah sebanyak n hari yang belum dibuka. */
const kado = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [hari(-i), { ayat: 6, bantu: 0, detik: 1 }]))
async function pilihSemua(sudah, ambil) {
  const p = await taman({ 'untai:riwayat': kado(sudah.length + ambil), 'untai:taman': sudah }); await siap(p); await p.waitForTimeout(500)
  for (let i = 0; i < ambil; i++) {
    const t = p.locator('.pilih-hadiah button').first(); const nama = (await t.innerText()).trim(); await t.click()
    await p.locator('.sebutan', { hasText: nama }).waitFor({ timeout: 6000 }).catch(() => { throw new Error(`${nama} tidak pernah didekati kamera`) })
    const [s, k] = [await p.locator('.sebutan').boundingBox(), await p.locator('.kebun-bingkai').boundingBox()]
    if (s) cek(s.x >= 0 && s.x + s.width <= 360 && s.y >= 40 && s.y + s.height < k.y + k.height - 30, `${nama} di luar bingkai: ${Math.round(s.x)}, ${Math.round(s.y)}`)
    if (i < ambil - 1) await tekan(p, 'Buka hadiah lagi')
  }
  await p.getByText(`${sudah.length + ambil} dari 24 hiasan`).waitFor(); return p
}
const uji = {
  'hadiah 1 sampai 12 dipilih, masing-masing didekati kamera dan disebut namanya': () => pilihSemua([], 12),
  'hadiah 13 sampai 24 dipilih, masing-masing didekati kamera dan disebut namanya': () => pilihSemua(SEMUA_HIASAN.slice(0, 12), 12),
  async 'hiasan disentuh menyebut namanya, dan tetap ada setelah dimuat ulang'() {
    const p = await taman({ 'untai:riwayat': kado(1) }); await siap(p); await p.locator('.pilih-hadiah button', { hasText: 'Semangka' }).click(); const s = p.locator('.sebutan', { hasText: 'Semangka' }); await s.waitFor(); const x = await s.boundingBox(); await s.waitFor({ state: 'hidden' })
    await p.touchscreen.tap(x.x + x.width / 2, x.y + x.height + 14); await s.waitFor()
    await p.reload(); await siap(p); await p.getByRole('img', { name: /berisi Semangka/ }).waitFor(); return p
  },
  async 'diputar dengan jari dan tombol, halamannya tidak ikut bergeser'() {
    // Animasinya dimatikan, jadi gambarnya hanya berubah kalau tamannya benar-benar berputar.
    const p = await taman(KEADAAN_TAMAN.penuh); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); await siap(p); await p.waitForTimeout(2500); const awal = await potret(p); await p.waitForTimeout(500); cek(await potret(p) === awal, 'gambarnya tidak diam'); const c = await p.context().newCDPSession(p); const jari = (type, x) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 330 }] })
    await jari('touchStart', 280); for (let x = 260; x >= 80; x -= 20) await jari('touchMove', x); await jari('touchEnd'); await p.waitForTimeout(700); const geser = await potret(p); cek(geser !== awal, 'tidak berputar'); cek(await p.evaluate(() => scrollX + scrollY) === 0, 'halaman bergeser')
    await tekan(p, 'Putar taman ke kanan'); await p.waitForTimeout(900); cek(await potret(p) !== geser, 'tombol putar tidak bekerja'); return p
  },
  async 'malam: judul dan tombol kembali tetap terbaca, lalu siang lagi'() {
    const p = await taman({ ...CONTOH, ...KEADAAN_TAMAN.penuh }); await siap(p); if (await p.getByRole('button', { name: 'Jadikan siang' }).count()) await tekan(p, 'Jadikan siang')
    const terang = () => p.evaluate(() => [...document.querySelectorAll('.atas p, .atas button svg, .isi-taman')].map((e) => { const [r, g, b] = getComputedStyle(e)[e.matches('svg') ? 'stroke' : 'color'].match(/[\d.]+/g).map(Number); return (r * 0.299 + g * 0.587 + b * 0.114) }))
    await p.waitForTimeout(1300); cek((await terang()).every((t) => t < 110), 'siang: ' + await terang()); await tekan(p, 'Jadikan malam'); await p.waitForTimeout(1500); cek((await terang()).every((t) => t > 200), 'malam: ' + await terang()); await tekan(p, 'Jadikan siang'); await p.waitForTimeout(1300); cek((await terang()).every((t) => t < 110), 'siang lagi'); return p
  },
  async 'didiamkan 25 detik: berhenti menggambar, lalu bangun saat disentuh'() {
    const p = await taman(KEADAAN_TAMAN.sudah, { atur: hitungGambar }); await siap(p); cek(await gambarSelama(p, 1000) > 5, 'tidak bergerak sejak awal'); await p.waitForTimeout(30000); const n = await gambarSelama(p, 1000); cek(n === 0, `masih menggambar ${n} kali`); await p.touchscreen.tap(180, 330); cek(await gambarSelama(p, 1000) > 5, 'tidak bangun'); return p
  },
  async 'HP dengan animasi dimatikan: gambarnya diam, tetapi hadiah tetap muncul'() {
    const p = await taman({ 'untai:riwayat': kado(1) }, { atur: hitungGambar }); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); await siap(p); await p.waitForTimeout(2500); const n = await gambarSelama(p, 1000); cek(n === 0, `masih menggambar ${n} kali`); const awal = await potret(p)
    await p.locator('.pilih-hadiah button').first().click(); await p.waitForTimeout(2500); cek(await potret(p) !== awal, 'hadiah tidak tergambar'); cek(await gambarSelama(p, 1000) === 0, 'tidak berhenti lagi'); return p
  },
  async 'tanpa kartu grafis: taman 2D'() { const p = await taman(KEADAAN_TAMAN.penuh, { tanpa3d: true }); await datar(p); cek(await p.locator('.petak').count() === 24, 'isi taman 2D'); cek(!await p.locator('canvas').count(), 'kanvas tertinggal'); return p },
  async 'bagian 3D gagal diunduh: taman 2D'() { const p = await taman(KEADAAN_TAMAN.sudah, { atur: (c) => c.route('**/panggung*.js', (r) => r.abort()) }); await datar(p); return p },
  async 'HP terlalu lambat: pindah sendiri ke taman 2D'() {
    const p = await taman(KEADAAN_TAMAN.sudah, { atur: (c) => c.addInitScript(() => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 130) }) }); await siap(p); await datar(p, 15000); cek(!await p.locator('canvas').count(), 'kanvas tertinggal'); return p
  },
  async 'kartu grafis diambil sistem: pulih kalau dikembalikan, taman 2D kalau tidak'() {
    const p = await taman(KEADAAN_TAMAN.penuh); await siap(p); await p.waitForTimeout(1500); await p.evaluate(() => { window.alat = document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context'); window.alat.loseContext() }); await p.waitForTimeout(600); await p.evaluate(() => window.alat.restoreContext()); await p.waitForTimeout(3500)
    cek(await p.locator('.kebun-3d.siap').count() === 1, 'tidak pulih'); await p.evaluate(() => window.alat.loseContext()); await datar(p); return p
  },
  async 'dibuka dan ditutup 20 kali: tidak ada kanvas yang tertinggal'() {
    const p = await buka(b, V, { isi: KEADAAN_TAMAN.sudah, layar: { nama: 'beranda' } }); const ingat = []; p.on('console', (m) => /WebGL|context/i.test(m.text()) && ingat.push(m.text()))
    for (let i = 0; i < 20; i++) { await p.evaluate(() => { history.pushState({ nama: 'taman' }, ''); dispatchEvent(new PopStateEvent('popstate')) }); await siap(p); await p.evaluate(() => { history.pushState({ nama: 'beranda' }, ''); dispatchEvent(new PopStateEvent('popstate')) }); await p.getByRole('button', { name: 'Taman', exact: true }).waitFor() }
    cek(!await p.locator('canvas').count(), 'kanvas tertinggal'); cek(!ingat.some((t) => /too many/i.test(t)), ingat[0]); return p
  },
}
let buruk = 0
const kerja = Object.entries(uji).map(([n, f]) => async () => { try { const p = await f(); if (p.galat.length) throw new Error('galat konsol: ' + p.galat[0]); await p.context().close(); console.log('LULUS', n) } catch (e) { buruk++; console.log('GAGAL', n, '|', e.message.split('\n').slice(0, 4).join(' ').slice(0, 500)) } })
const L = { mini: [320, 568], kecil: [360, 600], hp: [360, 740], besar: [412, 915], datar: [740, 360], tablet: [820, 1180], laptop: [1366, 768], monitor: [1920, 1080] }
const A = { daftar: [{ id: 1, nama: 'Abdurrahmaniyyah', bulu: 'secang' }], aktif: 1 }
for (const [l, [width, height]] of Object.entries(L)) kerja.push(async () => {
  const salah = []; for (const [k, isi] of Object.entries(KEADAAN_TAMAN)) { const p = await taman({ 'untai:anak': A, ...isi }, { V: { width, height } }); try { await siap(p); const r = await takMuat(p, true); if (r[0] > 0 || r[1] > 0 || r[2] || p.galat.length) salah.push(`${k}: ${r} ${p.galat}`) } catch (e) { salah.push(`${k}: ${e.message.split('\n')[0]}`) } await p.context().close() }
  if (salah.length) buruk++; console.log(salah.length ? 'GAGAL' : 'LULUS', `taman 3D di ${l}`, ...salah)
})
// Paling banyak empat taman sekaligus, supaya kartu grafisnya tidak kewalahan dan hasilnya tetap bisa dipercaya.
await Promise.all([0, 1, 2, 3].map(async () => { while (kerja.length) await kerja.shift()() }))
await b.close(); process.exitCode = buruk ? 1 : 0
