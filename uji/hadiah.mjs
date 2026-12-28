// Hadiah: dari bermain sampai hiasan ada di taman, sekali sehari, bisa dibatalkan, dan laporan mingguannya.
import { mulai, buka, data, hari, inti, url, CONTOH } from './alat.mjs'
const b = await mulai(); const V = { width: 360, height: 740 }
const tekan = (p, name) => p.getByRole('button', { name, exact: true }).click(); const teks = (p, t) => p.getByText(t).waitFor()
const cek = (s, m) => { if (!s) throw new Error(m) }
const simpan = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem('untai:' + k) ?? 'null'), k)
const pilih = async (p, t) => { const k = p.locator('.keping:not(.terpakai)'); const i = (await k.allInnerTexts()).map(inti).indexOf(inti(t)); await k.nth(i).click() }
const hafalan = async (p, surah) => { const s = data(surah); for (const [n, a] of s.ayat.entries()) { for (const k of a.kata) await pilih(p, k.teks); await tekan(p, n === s.ayat.length - 1 ? 'Lihat hasilnya' : 'Ayat berikutnya') } }
const M = (surah) => ({ nama: 'main', surah, latihan: 'hafalan', dari: 0, ke: 1 })
const uji = {
  async 'tiga ayat belum cukup, enam ayat membuka satu hadiah, dan hanya satu hari itu'() {
    const p = await buka(b, V, { layar: { ...M(108), dalam: 1 } }); await hafalan(p, 108); await teks(p, 'Tinggal 3 ayat lagi untuk hadiah hari ini.'); cek(!await p.getByRole('button', { name: 'Buka hadiah' }).count(), 'terlalu cepat')
    await tekan(p, 'Ulangi'); await hafalan(p, 108); await tekan(p, 'Buka hadiah'); await teks(p, 'Pilih satu untuk tamanmu'); cek(await p.locator('.petak').count() === 0, 'taman tidak kosong')
    await p.locator('.pilih-hadiah button', { hasText: 'Semangka' }).dblclick(); await teks(p, 'Semangka sudah ada di tamanmu.'); await p.waitForTimeout(900)
    cek(await p.locator('.petak').count() === 1, 'bukan satu hiasan'); cek((await simpan(p, 'taman')).join() === 'semangka', 'simpanan'); cek((await simpan(p, 'riwayat'))[hari(0)].ayat === 6, 'riwayat')
    const x = await p.locator('.petak').boundingBox(); cek(x.x > 0 && x.x + x.width < 360, `hiasan baru di luar layar: ${Math.round(x.x)}`)
    await p.reload(); await teks(p, 'Hadiah hari ini sudah dibuka'); cek(await p.locator('.petak').count() === 1, 'hilang setelah dimuat ulang')
    await tekan(p, 'Ke beranda'); await p.getByRole('button', { name: 'Taman', exact: true }).waitFor(); await p.evaluate((l) => { history.pushState(l, ''); dispatchEvent(new PopStateEvent('popstate')) }, M(114)); await hafalan(p, 114); await p.getByRole('heading', { name: /An-Nas/ }).waitFor(); cek(!await p.locator('.hadiah, .sisa-hadiah').count(), 'hadiah kedua di hari yang sama'); return p
  },
  async 'setor membuka hadiah, dibatalkan menutupnya lagi'() {
    const p = await buka(b, V, { isi: CONTOH, layar: { nama: 'setoran', surah: 114, dariSurah: false } }); await tekan(p, 'Perlu diulang'); await p.getByRole('button', { name: 'Buka hadiah' }).waitFor(); await tekan(p, 'Batalkan penilaian'); cek(!Object.keys((await simpan(p, 'riwayat'))[hari(0)].setor).length, 'riwayat setor')
    await p.evaluate(() => { history.pushState({ nama: 'beranda' }, ''); dispatchEvent(new PopStateEvent('popstate')) }); await p.getByRole('button', { name: 'Taman', exact: true }).waitFor(); return p
  },
  async 'dua hari yang belum dibuka: dua kali memilih, pilihannya bergeser'() {
    const p = await buka(b, V, { isi: { 'untai:riwayat': { [hari(-1)]: { ayat: 8, bantu: 0, detik: 1 }, [hari(-4)]: { ayat: 0, bantu: 0, detik: 0, setor: { 114: false } } } }, layar: { nama: 'beranda' } })
    { const x = await p.locator('.balon-udara.ke-taman').boundingBox(); await p.touchscreen.tap(x.x + x.width / 2, x.y + x.height / 2) } await p.locator('.pilih-hadiah button', { hasText: 'Balon' }).click(); await tekan(p, 'Buka hadiah lagi'); cek((await p.locator('.pilih-hadiah').innerText()).split('\n').filter(Boolean).join() === 'Kincir angin,Semangka,Kereta', 'tawaran'); await p.locator('.pilih-hadiah button', { hasText: 'Kereta' }).click(); await teks(p, 'Kereta sudah ada')
    await tekan(p, 'Ayo berlatih'); await p.locator('.dahan').waitFor(); cek((await simpan(p, 'taman')).join() === 'balon,kereta', 'taman'); return p
  },
  async 'taman tiap anak terpisah, dan menghapus anak ikut membuang tamannya'() {
    const p = await buka(b, V, { isi: { 'untai:anak': { daftar: [{ id: 1, nama: 'Aisyah', bulu: 'secang' }, { id: 2, nama: 'Umar', bulu: 'daun' }], aktif: 2 }, 'untai:taman': ['balon'], 'untai:2:taman': ['ikan', 'tulip'], 'untai:2:riwayat': { [hari(0)]: { ayat: 1, bantu: 0, detik: 5 } } }, layar: { nama: 'taman' } })
    await teks(p, '2 dari 24 hiasan'); await teks(p, 'Taman Umar'); await p.evaluate(() => { history.pushState({ nama: 'profil', id: 2 }, ''); dispatchEvent(new PopStateEvent('popstate')) }); await tekan(p, 'Hapus Umar'); await p.locator('.hapus input').fill('Umar'); await p.locator('.bahaya').click(); await p.waitForTimeout(200)
    cek(await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('untai:2:')).length) === 0, 'sisa ' + await p.evaluate(() => Object.keys(localStorage).join())); cek((await simpan(p, 'taman')).join() === 'balon', 'taman Aisyah'); return p
  },
  async 'laporan: nama hanya ikut kalau dicentang, dan isinya benar'() {
    const p = await buka(b, V, { atur: (c) => c.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(url).origin }), isi: { ...CONTOH, 'untai:anak': { daftar: [{ id: 1, nama: 'Aisyah', bulu: 'secang' }], aktif: 1 }, 'untai:taman': ['balon'], 'untai:riwayat': { [hari(0)]: { ayat: 7, bantu: 2, detik: 400, setor: { 114: true } }, [hari(-9)]: { ayat: 3, bantu: 0, detik: 100 } } }, layar: { nama: 'ortu' } })
    const baca = async () => { await tekan(p, 'Salin laporan'); await teks(p, 'Laporan tersalin'); return p.evaluate(() => navigator.clipboard.readText()) }
    const a = await baca(); cek(!/Aisyah/.test(a), 'nama bocor'); for (const t of ['Berlatih: 1 dari 7 hari, sekitar 7 menit', 'Pekan sebelumnya: 1 dari 7 hari, sekitar 2 menit', 'Ayat diselesaikan: 7 kali, 2 dengan bantuan', 'Disetor: An-Nas (lancar)', 'Masih dibantu: An-Nas ayat 4, 5', 'Hiasan taman: 1 dari 24']) cek(a.includes(t), 'tidak ada: ' + t + '\n' + a)
    await p.getByLabel('Sertakan nama Aisyah').check(); cek(!await p.getByText('Laporan tersalin').count(), 'keterangan salin basi'); cek((await baca()).includes('Nama: Aisyah'), 'nama'); return p
  },
  async 'riwayat rusak tidak membuat layar kosong'() { const p = await buka(b, V, { isi: { 'untai:taman': { a: 1 }, 'untai:riwayat': null }, layar: { nama: 'taman' } }); await teks(p, '0 dari 24 hiasan'); return p },
}
let buruk = 0
await Promise.all(Object.entries(uji).map(async ([n, f]) => { try { const p = await f(); if (p.galat.length) throw new Error('galat konsol: ' + p.galat[0]); console.log('LULUS', n) } catch (e) { buruk++; console.log('GAGAL', n, '|', e.message.split('\n').slice(0, 4).join(' ').slice(0, 700)) } }))
// Taman di semua keadaan dan ukuran layar: tidak menggulir ke bawah, dan semua tombol serta tulisan utuh di dalam layar.
// Hiasan yang bergoyang dihentikan di titik terjauhnya, supaya yang keluar layar sesaat pun ketahuan.
const L = { mini: [320, 568], kecil: [360, 600], hp: [360, 740], besar: [412, 915], datar: [740, 360], tablet: [820, 1180], laptop: [1366, 768], monitor: [1920, 1080] }
const S = ['balon', 'kincir', 'semangka', 'kereta', 'bungamatahari', 'katak', 'pesawat', 'pohonapel', 'sepeda', 'ikan', 'tenda', 'tulip', 'perahu', 'merpati', 'landak', 'payung', 'lentera', 'nanas', 'roket', 'rumahpohon', 'stroberi', 'ketupat', 'capung', 'kaktus']
const A = { daftar: [{ id: 1, nama: 'Abdurrahmaniyyah', bulu: 'secang' }], aktif: 1 }, R = { [hari(0)]: { ayat: 7, bantu: 0, detik: 1 } }
const K = { kosong: {}, kado: { 'untai:riwayat': R, 'untai:taman': ['balon', 'semangka', 'kereta', 'katak', 'pesawat', 'sepeda', 'ikan', 'tenda', 'tulip', 'perahu', 'merpati', 'landak', 'payung', 'lentera', 'nanas', 'roket', 'stroberi', 'ketupat', 'capung', 'kaktus'] }, sudah: { 'untai:riwayat': { [hari(0)]: { ayat: 7, bantu: 0, detik: 1, hadiah: true } }, 'untai:taman': ['balon'] }, penuh: { 'untai:taman': S } }
await Promise.all(Object.entries(L).map(async ([l, [width, height]]) => {
  const salah = []; for (const [k, isi] of Object.entries(K)) for (const layar of [{ nama: 'taman' }, ...(k === 'kado' ? [{ nama: 'beranda' }] : [])]) {
    const p = await buka(b, { width, height }, { isi: { 'untai:anak': A, ...isi }, layar }); const r = await p.evaluate((taman) => { for (const a of document.getAnimations()) if (a.effect.getComputedTiming().iterations === Infinity) { a.pause(); a.currentTime = a.effect.getComputedTiming().duration / 2 } const luar = [...document.querySelectorAll(taman ? 'main button, main .ucapan, main .atas p, .isi-taman' : '.papan button, .langit button strong, .ajakan *')].filter((e) => e.checkVisibility()).map((e) => [e, e.getBoundingClientRect()]).filter(([e, x]) => x.left < -0.5 || x.right > innerWidth + 0.5 || x.top < -0.5 || x.bottom > innerHeight + 0.5 || e.scrollWidth > e.clientWidth + 1).map(([e]) => e.textContent || e.className); return [document.documentElement.scrollWidth - innerWidth, taman ? document.documentElement.scrollHeight - innerHeight : 0, luar.join('|')] }, layar.nama === 'taman')
    if (r[0] > 0 || r[1] > 0 || r[2] || p.galat.length) salah.push(`${layar.nama} ${k}: ${r} ${p.galat}`); await p.context().close() }
  if (salah.length) buruk++; console.log(salah.length ? 'GAGAL' : 'LULUS', `taman di ${l}`, ...salah)
}))
await b.close(); process.exitCode = buruk ? 1 : 0
