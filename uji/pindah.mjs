// Memindahkan kemajuan antar dua HP: dua konteks browser yang tidak berbagi penyimpanan.
import { mulai, buka, hari, CONTOH, takMuat, tuntas } from './alat.mjs'
const b = await mulai(); const V = { width: 360, height: 740 }
const tekan = (p, name) => p.getByRole('button', { name, exact: true }).click()
const cek = (s, m) => { if (!s) throw new Error(m) }
const semua = (p) => p.evaluate(() => Object.fromEntries(Object.entries({ ...localStorage }).filter(([k]) => !/terakhir$|pengingat$|riwayat$|cadangan$/.test(k)).map(([k, v]) => [k, JSON.parse(v)])))
// Semua halaman dalam satu Chrome berbagi papan klip, jadi uji yang berjalan bersamaan bisa saling menimpa pesan.
// Di sini tiap halaman diberi papan klip sendiri. Papan klip yang asli diuji lewat laporan di hadiah.mjs.
const atur = (c) => c.addInitScript(() => { let isi = ''; navigator.clipboard.writeText = async (t) => { isi = t }; navigator.clipboard.readText = async () => isi })
const DUA = { ...CONTOH, 'untai:taman': ['balon', 'kincir', 'katak'], 'untai:2:taman': [], 'untai:riwayat': { [hari(0)]: { ayat: 9, bantu: 1, detik: 100 } }, 'untai:anak': { daftar: [{ id: 1, nama: 'Aisyah', bulu: 'secang' }, { id: 2, nama: 'Umar', bulu: 'daun' }], aktif: 2 }, 'untai:2:kemajuan:112': tuntas(4), 'untai:2:murojaah': { 112: { tingkat: 2, jatuhTempo: hari(8), terakhir: hari(-2) } } }
const kode = async (isi) => { const p = await buka(b, V, { isi, atur, layar: { nama: 'beranda' } }); await tekan(p, 'Ayah Bunda'); await tekan(p, 'Kirim ke HP lain'); await tekan(p, 'Salin pesan'); await p.getByText('Pesan tersalin').waitFor(); return [p, await p.evaluate(() => navigator.clipboard.readText())] }
/** n setoran kemarin dan sebelumnya, satu setiap hari. */
const SETOR = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [hari(-1 - i), { ayat: 0, bantu: 0, detik: 0, setor: { 114: true } }]))
const isiLayar = (n) => ({ layar: { nama: n } })
const tempel = async (p, t) => p.getByLabel('Pesan dari HP lama').fill(t)
const uji = {
  async 'dua anak ke HP baru: semua catatan sama persis, lalu bisa langsung dipakai'() {
    const [a, pesan] = await kode(DUA); const p = await buka(b, V); await tekan(p, 'Ayah Bunda'); await tekan(p, 'Terima dari HP lain'); await tempel(p, pesan); await p.getByText('Umar', { exact: true }).waitFor();
    cek(Object.keys(await semua(p)).join() === 'untai:anak', 'tersimpan sebelum disetujui'); await tekan(p, 'Pakai kemajuan ini'); await p.getByText('Kemajuan sudah pindah').waitFor();
    const [x, y] = [await semua(a), await semua(p)]; x['untai:anak'].aktif = y['untai:anak'].aktif; const urut = (o) => (Array.isArray(o) ? o.map(urut) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, urut(o[k])])) : o); const rapi = (o) => JSON.stringify(urut(o)); cek(rapi(x) === rapi(y), 'berbeda:\n' + rapi(x) + '\n' + rapi(y))
    await tekan(p, 'Ke beranda'); await p.getByRole('button', { name: 'Aisyah, ganti anak' }).waitFor(); await p.getByRole('button', { name: 'Murojaah An-Nas' }).waitFor(); cek(await p.evaluate(() => history.state?.dalam ?? 0) === 0, 'riwayat'); await p.reload(); await p.locator('.dahan, .pilih-anak').waitFor(); return p
  },
  async 'satu anak tanpa nama dari versi lama'() { const [a, pesan] = await kode(CONTOH); const p = await buka(b, V, isiLayar('terima')); await tempel(p, pesan); await tekan(p, 'Pakai kemajuan ini'); await tekan(p, 'Ke beranda'); cek(JSON.stringify((await semua(p))['untai:murojaah']) === JSON.stringify((await semua(a))['untai:murojaah']), 'murojaah'); return p },
  async 'nama sama di kedua HP: digabung, tidak ada yang hilang'() {
    const [, pesan] = await kode(DUA); const p = await buka(b, V, { ...isiLayar('terima'), isi: { 'untai:anak': { daftar: [{ id: 1, nama: 'umar', bulu: 'laut' }], aktif: 1 }, 'untai:kemajuan:112': { tirukan: { 1: 'dibantu' } }, 'untai:kemajuan:108': { tirukan: { 1: 'mandiri' } } } })
    await tempel(p, pesan); await p.getByText('digabung dengan catatan umar').waitFor(); await tekan(p, 'Pakai kemajuan ini'); await p.getByText('sudah pindah').waitFor(); const s = await semua(p)
    cek(s['untai:kemajuan:112'].tirukan[1] === 'mandiri' && s['untai:kemajuan:108'].tirukan[1] === 'mandiri' && s['untai:murojaah'][112].tingkat === 2, JSON.stringify(s)); cek(s['untai:anak'].daftar.map((a) => a.nama).join() === 'umar,Aisyah', 'daftar'); return p
  },
  async 'pesan terpotong, bukan kode, dan versi baru: dijelaskan, tombolnya tidak ada'() {
    const [, pesan] = await kode(DUA); const p = await buka(b, V, isiLayar('terima')); for (const [t, m] of [[pesan.slice(0, -30), 'tidak lengkap'], ['halo', 'Belum ada kode'], ['UNTAI9-AB-SELESAI', 'versi Untai yang lebih baru']]) { await tempel(p, t); await p.getByText(m).waitFor(); cek(await p.getByRole('button', { name: 'Pakai kemajuan ini' }).count() === 0, 'tombol ' + m) } await tempel(p, ''); cek(await p.locator('.salah').count() === 0, 'sisa pesan'); return p
  },
  async 'belum ada kemajuan: tidak ada yang dikirim'() { const p = await buka(b, V, isiLayar('kirim')); await p.getByText('Belum ada kemajuan').waitFor(); cek(await p.getByRole('button', { name: /pesan/ }).count() === 0, 'tombol'); return p },
  async 'penyimpanan penuh: diberi tahu, data lama utuh, tidak ada sisa'() {
    const [, pesan] = await kode(DUA); const ada = { 'untai:anak': { daftar: [{ id: 1, nama: 'Hana', bulu: 'laut' }], aktif: 1 }, 'untai:kemajuan:108': { tirukan: { 1: 'mandiri' } } }; const p = await buka(b, V, { ...isiLayar('terima'), isi: ada }); const lama = JSON.stringify(await semua(p))
    await tempel(p, pesan); await p.evaluate(() => { let n = 0; const asli = Storage.prototype.setItem; Storage.prototype.setItem = function (...x) { if (++n > 6) throw new DOMException('penuh', 'QuotaExceededError'); return asli.apply(this, x) } }); await tekan(p, 'Pakai kemajuan ini'); await p.getByText('Penyimpanan HP ini penuh').waitFor(); cek(JSON.stringify(await semua(p)) === lama, 'berubah: ' + JSON.stringify(await semua(p))); return p
  },
  async 'papan klip ditolak: masih bisa disalin'() { const p = await buka(b, V, { isi: DUA, layar: { nama: 'kirim' } }); await p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('x')); document.execCommand = () => false }); await tekan(p, 'Salin pesan'); cek((await p.getByLabel('Pesan untuk disalin').inputValue()).endsWith('-SELESAI'), 'pesan'); return p },
  async 'setoran ketiga: orang tua diingatkan, dan berhenti setelah cadangannya dibuat'() {
    const p = await buka(b, V, { atur, isi: { ...CONTOH, 'untai:riwayat': SETOR(2) } }); const ingat = p.locator('.tombol-ortu.ingat'); cek(await ingat.count() === 0, 'terlalu cepat'); await tekan(p, 'Ayah Bunda'); await p.getByRole('heading', { name: 'Cadangan dan pindah HP' }).waitFor(); cek(await p.getByRole('button', { name: 'Kirim cadangan' }).count() === 0, 'kartu terlalu cepat'); await tekan(p, 'Kembali ke beranda')
    await tekan(p, 'Murojaah An-Nas'); await tekan(p, 'Lancar'); await p.getByRole('heading', { name: /Alhamdulillah/ }).waitFor(); await p.goBack(); await ingat.click(); await p.getByText('Sudah 3 kali setor, dan belum ada cadangannya.').waitFor()
    // Membuka layarnya saja belum berarti cadangannya dibuat.
    await tekan(p, 'Kirim cadangan'); await p.goBack(); await tekan(p, 'Kirim cadangan'); await tekan(p, 'Salin pesan'); await p.getByText('Pesan tersalin').waitFor(); await p.goBack()
    await p.getByText('Cadangan terakhir dibuat hari ini.').waitFor(); cek(await p.getByRole('button', { name: 'Kirim cadangan' }).count() === 0, 'kartu masih ada'); await p.goBack(); await tekan(p, 'Ayah Bunda'); await p.goBack(); await p.reload(); await p.locator('.dahan').waitFor(); cek(await ingat.count() === 0, 'diingatkan lagi setelah dibuka ulang'); return p
  },
  async 'menu berbagi ditutup tanpa mengirim: tetap diingatkan'() {
    const p = await buka(b, V, { isi: { ...CONTOH, 'untai:riwayat': SETOR(4), 'untai:cadangan': hari(-9) }, layar: { nama: 'ortu' }, atur: (c) => c.addInitScript(() => { navigator.share = () => (window.setuju ? Promise.resolve() : Promise.reject(new DOMException('batal', 'AbortError'))) }) })
    await p.getByText('Sudah 4 kali setor sejak cadangan terakhir.').waitFor(); await tekan(p, 'Kirim cadangan'); await tekan(p, 'Kirim pesan'); await p.waitForTimeout(150); await tekan(p, 'Kembali ke Ayah Bunda'); await tekan(p, 'Kirim cadangan'); await p.evaluate(() => { window.setuju = true }); await tekan(p, 'Kirim pesan'); await p.waitForTimeout(150); await tekan(p, 'Kembali ke Ayah Bunda'); await p.getByText('Cadangan terakhir dibuat hari ini.').waitFor(); cek(await p.getByRole('button', { name: 'Kirim cadangan' }).count() === 0, 'kartu masih ada'); return p
  },
  async 'setoran saudaranya ikut dihitung, dan tandanya muat di layar kecil'() {
    for (const ukuran of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) for (const nama of ['Aisyah', 'Muhammad Fa']) {
      const p = await buka(b, ukuran, { isi: { ...DUA, 'untai:anak': { daftar: [{ id: 1, nama, bulu: 'secang' }, { id: 2, nama: 'Umar', bulu: 'daun' }], aktif: 1 }, 'untai:riwayat': SETOR(1), 'untai:2:riwayat': SETOR(2) }, layar: { nama: 'beranda' } })
      await p.locator('.tombol-ortu.ingat').waitFor(); const [x, , potong] = await takMuat(p); cek(x <= 0 && !potong, `${ukuran.width} ${nama}: geser ${x}, terpotong ${potong}`); if (p.galat.length) throw new Error(p.galat[0]); await p.context().close()
    }
    return { galat: [] }
  },
  async 'browser diminta menjaga data begitu anak mulai berlatih, cukup sekali'() {
    const p = await buka(b, V, { isi: CONTOH, atur: (c) => c.addInitScript(() => { window.minta = 0; StorageManager.prototype.persist = () => { window.minta++; return Promise.reject(new Error('ditolak')) } }) }); const minta = () => p.evaluate(() => window.minta); cek(await minta() === 0, 'diminta sebelum bermain')
    for (let i = 0; i < 2; i++) { await p.getByRole('button', { name: /^Al-Falaq/ }).click(); await p.getByRole('heading', { name: 'Al-Falaq' }).waitFor(); await p.locator('main button').filter({ hasText: /^(Mulai|Lanjut)/ }).first().click(); await p.waitForTimeout(200); cek(await minta() === 1, `diminta ${await minta()} kali`); await p.goBack(); await p.goBack(); await p.locator('.dahan').waitFor() } return p
  },
}
let buruk = 0
await Promise.all(Object.entries(uji).map(async ([n, f]) => { try { const p = await f(); if (p.galat.length) throw new Error('galat konsol: ' + p.galat[0]); console.log('LULUS', n) } catch (e) { buruk++; console.log('GAGAL', n, '|', e.message.split('\n').slice(0, 4).join(' ').slice(0, 900)) } }))
await b.close(); process.exitCode = buruk ? 1 : 0
