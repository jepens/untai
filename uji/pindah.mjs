// Memindahkan kemajuan antar dua HP: dua konteks browser yang tidak berbagi penyimpanan.
import { mulai, buka, hari, CONTOH, tuntas } from './alat.mjs'
const b = await mulai(); const V = { width: 360, height: 740 }
const tekan = (p, name) => p.getByRole('button', { name, exact: true }).click()
const cek = (s, m) => { if (!s) throw new Error(m) }
const semua = (p) => p.evaluate(() => Object.fromEntries(Object.entries({ ...localStorage }).filter(([k]) => !/terakhir$|pengingat$|riwayat$|panduan$/.test(k)).map(([k, v]) => [k, JSON.parse(v)])))
// Semua halaman dalam satu Chrome berbagi papan klip, jadi uji yang berjalan bersamaan bisa saling menimpa pesan.
// Di sini tiap halaman diberi papan klip sendiri. Papan klip yang asli diuji lewat laporan di hadiah.mjs.
const atur = (c) => c.addInitScript(() => { let isi = ''; navigator.clipboard.writeText = async (t) => { isi = t }; navigator.clipboard.readText = async () => isi })
const DUA = { ...CONTOH, 'untai:taman': ['balon', 'kincir', 'katak'], 'untai:2:taman': [], 'untai:riwayat': { [hari(0)]: { ayat: 9, bantu: 1, detik: 100 } }, 'untai:anak': { daftar: [{ id: 1, nama: 'Aisyah', bulu: 'secang' }, { id: 2, nama: 'Umar', bulu: 'daun' }], aktif: 2 }, 'untai:2:kemajuan:112': tuntas(4), 'untai:2:murojaah': { 112: { tingkat: 2, jatuhTempo: hari(8), terakhir: hari(-2) } } }
const kode = async (isi) => { const p = await buka(b, V, { isi, atur, layar: { nama: 'beranda' } }); await tekan(p, 'Ayah Bunda'); await tekan(p, 'Kirim ke HP lain'); await tekan(p, 'Salin pesan'); await p.getByText('Pesan tersalin').waitFor(); return [p, await p.evaluate(() => navigator.clipboard.readText())] }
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
}
let buruk = 0
await Promise.all(Object.entries(uji).map(async ([n, f]) => { try { const p = await f(); if (p.galat.length) throw new Error('galat konsol: ' + p.galat[0]); console.log('LULUS', n) } catch (e) { buruk++; console.log('GAGAL', n, '|', e.message.split('\n').slice(0, 4).join(' ').slice(0, 900)) } }))
await b.close(); process.exitCode = buruk ? 1 : 0
