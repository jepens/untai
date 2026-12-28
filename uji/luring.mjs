// Tanpa internet. Butuh hasil build (bukan server pengembangan) dan internet, karena memakai suara asli.
import { mulai, buka, JUMLAH_AYAT } from './alat.mjs'
const SUARA = Object.values(JUMLAH_AYAT).reduce((a, b) => a + b, 0)
const b = await mulai(); const V = { width: 360, height: 740 }; const cek = (s, m) => { if (!s) throw new Error(m) }
const siap = (p) => p.evaluate(async () => { await navigator.serviceWorker.ready; for (let i = 0; i < 50 && (await caches.keys()).length < 1; i++) await new Promise((r) => setTimeout(r, 100)) })
const uji = {
  async 'suara asli berputar sampai habis, lalu giliran anak'() {
    const p = await buka(b, V, { luring: true, tanpaSuara: false }); await p.getByRole('button', { name: /Al-Ikhlas/ }).click(); await p.getByRole('button', { name: 'Mulai menirukan' }).click()
    await p.getByText('Simak dulu').waitFor(); const t = Date.now(); await p.getByText('Giliranmu, tirukan bacaannya').waitFor({ timeout: 25000 }); cek(Date.now() - t > 2000, 'terlalu cepat'); return ((Date.now() - t) / 1000).toFixed(1) + ' detik'
  },
  async 'tanpa internet dan tanpa simpanan: aplikasi terbuka, ada pesan suara'() {
    const p = await buka(b, V, { luring: true, tanpaSuara: false }); await siap(p); await p.context().setOffline(true); await p.reload(); await p.getByRole('heading', { name: 'Untai' }).waitFor()
    await p.getByRole('button', { name: /Al-Ikhlas/ }).click(); await p.getByRole('button', { name: 'Mulai menirukan' }).click(); await p.getByText('Minta Ayah Bunda membacakan').waitFor(); await p.getByRole('button', { name: 'Ayat berikutnya' }).click()
  },
  async 'tanpa internet: taman 3D tetap terbuka walaupun belum pernah dibuka'() {
    const p = await buka(b, V, { luring: true }); await siap(p); await p.waitForFunction(async () => { for (const k of await caches.keys()) if ((await (await caches.open(k)).keys()).some((r) => /panggung/.test(r.url))) return true; return false }); await p.context().setOffline(true); await p.evaluate(() => history.pushState({ nama: 'taman' }, '')); await p.reload(); await p.locator('.kebun-3d.siap canvas').waitFor()
  },
  async 'tanpa internet: panduan terbuka lengkap dengan gambarnya'() {
    const p = await buka(b, V, { luring: true }); await siap(p); await p.waitForFunction(async () => { for (const k of await caches.keys()) if ((await (await caches.open(k)).keys()).some((r) => /taman.*webp/.test(r.url))) return true; return false }); await p.context().setOffline(true); await p.reload(); await p.getByRole('button', { name: 'Panduan' }).first().click()
    await p.locator('.foto').scrollIntoViewIfNeeded(); await p.waitForFunction(() => [...document.querySelectorAll('.panduan img')].every((g) => g.complete && g.naturalWidth > 0))
  },
  async [`simpan ${SUARA} suara, matikan internet, suara tetap berputar, lalu hapus`]() {
    const p = await buka(b, V, { luring: true, tanpaSuara: false }); await siap(p); await p.getByRole('button', { name: 'Ayah Bunda' }).click(); await p.getByRole('button', { name: 'Simpan suara di HP ini' }).click()
    await p.getByText('Semua suara sudah tersimpan').waitFor({ timeout: 45000 })
    await p.context().setOffline(true); await p.goBack(); await p.reload(); const hasil = []
    for (const s of [/^Al-Fatihah/, /^Al-Qari'ah/]) { await p.getByRole('button', { name: s }).click(); await p.getByRole('button', { name: 'Mulai menirukan' }).click(); await p.getByText('Simak dulu').waitFor(); const t = Date.now(); await p.getByText('Giliranmu').waitFor({ timeout: 25000 }); hasil.push(((Date.now() - t) / 1000).toFixed(1)); await p.goBack(); await p.goBack() }
    await p.getByRole('button', { name: 'Ayah Bunda' }).click(); await p.getByText('Semua suara sudah tersimpan').waitFor(); await p.getByRole('button', { name: 'Hapus suara tersimpan' }).click(); await p.getByRole('button', { name: 'Simpan suara di HP ini' }).waitFor()
    cek(hasil.every((h) => h > 2), 'durasi ' + hasil); return hasil.join(' dan ') + ' detik tanpa internet'
  },
  async 'internet putus di tengah penyimpanan: bisa dilanjutkan'() {
    let n = 0; const p = await buka(b, V, { luring: true, tanpaSuara: false, atur: (c) => c.route('**/*quranicaudio*/**', (r) => (++n > 10 ? r.abort() : r.fulfill({ status: 200, contentType: 'audio/mpeg', headers: { 'access-control-allow-origin': '*' }, body: 'x' }))) })
    await p.getByRole('button', { name: 'Ayah Bunda' }).click(); await p.getByRole('button', { name: 'Simpan suara di HP ini' }).click(); await p.getByText(`Baru 10 dari ${SUARA} suara tersimpan`).waitFor(); await p.getByRole('button', { name: 'Lanjut menyimpan' }).waitFor()
  },
}
let buruk = 0
await Promise.all(Object.entries(uji).map(async ([n, f]) => { try { console.log('LULUS', n, (await f()) ?? '') } catch (e) { buruk++; console.log('GAGAL', n, '|', e.message.split('\n').slice(0, 3).join(' ')) } }))
await b.close(); process.exitCode = buruk ? 1 : 0
