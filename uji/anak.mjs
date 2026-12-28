// Alur beberapa anak dalam satu HP, dijalankan seperti orang tua dan anak memakainya.
import { readFileSync } from 'node:fs'
import { mulai, buka, CONTOH, tuntas } from './alat.mjs'
const b = await mulai(); const V = { width: 360, height: 740 }
const tekan = (p, name, exact = false) => p.getByRole('button', { name, exact }).click()
const judul = (p, name) => p.getByRole('heading', { name, exact: true }).waitFor()
const cek = (s, pesan) => { if (!s) throw new Error(pesan) }
const baca = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem('untai:' + k)), k)
const bulu = (p) => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--kepala').trim())
const tambah = async (p, nama, warna) => { await tekan(p, 'Tambah anak'); await p.getByLabel('Nama panggilan').fill(nama); if (warna) await p.locator('.pilihan-bulu label', { hasText: warna }).click(); await tekan(p, 'Simpan'); await p.getByText('Ayah Bunda', { exact: true }).first().waitFor() }
const DUA = { ...CONTOH, 'untai:anak': { daftar: [{ id: 1, nama: 'Aisyah', bulu: 'secang' }, { id: 2, nama: 'Umar', bulu: 'daun' }], aktif: 1 } }
const setor = async (p, surah) => { await p.locator('.dahan button', { hasText: surah }).click(); await tekan(p, 'Setor hafalan ke Ayah Bunda'); await tekan(p, 'Lancar'); await tekan(p, 'Selesai'); await tekan(p, 'Kembali ke semua surah') }
const uji = {
  async 'satu anak: tidak ditanya siapa, kemajuan versi 1.0 tetap ada'() { const p = await buka(b, V, { isi: CONTOH }); await judul(p, 'Untai'); await p.getByRole('button', { name: 'Murojaah An-Nas' }).waitFor(); cek(await p.locator('.ganti-anak').count() === 0, 'ada tombol ganti'); return p },
  async 'menambah anak: mulai dari kosong, milik kakak tidak berubah'() {
    const p = await buka(b, V, { isi: CONTOH }); const lama = await p.evaluate(() => JSON.stringify([localStorage['untai:murojaah'], localStorage['untai:kemajuan:114'], localStorage['untai:kemajuan:1']]))
    await tekan(p, 'Ayah Bunda'); await tekan(p, 'Beri nama'); await p.getByLabel('Nama panggilan').fill('Aisyah'); await tekan(p, 'Simpan'); await tambah(p, 'Umar', 'Hijau')
    await judul(p, 'Jadwal murojaah Umar'); await p.getByText('Belum ada surah yang disetor').waitFor(); await tekan(p, 'Kembali ke beranda'); await judul(p, 'Assalamualaikum, Umar!'); await tekan(p, 'Laki-laki'); await p.getByRole('button', { name: 'Umar, ganti anak' }).waitFor()
    cek(await bulu(p) === '#2f9e68', 'warna burung ' + await bulu(p)); await setor(p, 'Al-Ikhlas'); cek(Object.keys(await baca(p, '2:murojaah')).join() === '112', 'murojaah Umar')
    cek(await p.evaluate(() => JSON.stringify([localStorage['untai:murojaah'], localStorage['untai:kemajuan:114'], localStorage['untai:kemajuan:1']])) === lama, 'catatan Aisyah berubah')
    await tekan(p, 'Umar, ganti anak'); await tekan(p, /^Aisyah/); await p.getByRole('button', { name: 'Murojaah An-Nas' }).waitFor(); cek(await bulu(p) === '#f7b718', 'burung Aisyah'); return p
  },
  async 'permainan tercatat ke anak yang aktif saja'() {
    const p = await buka(b, V, { isi: { ...DUA, 'untai:anak': { ...DUA['untai:anak'], aktif: 2 } }, layar: { nama: 'main', surah: 108, latihan: 'tirukan', dari: 0, ke: 1 } }); await tekan(p, 'Ayat berikutnya')
    cek((await baca(p, '2:kemajuan:108')).tirukan[1], 'Umar'); cek(await baca(p, 'kemajuan:108') === null, 'masuk ke Aisyah'); return p
  },
  async 'dibuka baru dengan dua anak: ditanya dulu, lalu tombol kembali tidak balik ke pertanyaan'() {
    const p = await buka(b, V, { isi: DUA }); await judul(p, 'Siapa yang bermain?'); cek(await p.locator('.label.tempo').count() === 1, 'tanda murojaah'); await tekan(p, 'Umar'); await p.getByRole('button', { name: 'Umar, ganti anak' }).waitFor()
    cek((await baca(p, 'anak')).aktif === 2, 'aktif'); const n = await p.evaluate(() => history.length); await tekan(p, 'Umar, ganti anak'); await tekan(p, 'Umar'); await p.locator('.dahan').waitFor(); cek(await p.evaluate(() => history.state.dalam) === 0, 'riwayat menumpuk'); cek(await p.evaluate(() => history.length) <= n + 1, 'riwayat'); return p
  },
  async 'dimuat ulang di tengah permainan: tidak ditanya lagi'() { const p = await buka(b, V, { isi: DUA, layar: { nama: 'main', surah: 114, latihan: 'tirukan', dari: 0, ke: 1 } }); await p.reload(); await p.getByText('An-Nas ayat 1 dari 6').waitFor(); return p },
  async 'nama kosong dan nama kembar ditolak dengan penjelasan'() {
    const p = await buka(b, V, { isi: DUA, layar: { nama: 'profil' } }); await tekan(p, 'Simpan'); await p.getByRole('alert').filter({ hasText: 'Tulis dulu' }).waitFor(); await p.getByLabel('Nama panggilan').fill(' umar '); await p.keyboard.press('Enter'); await p.getByRole('alert').filter({ hasText: 'sudah dipakai' }).waitFor()
    cek((await baca(p, 'anak')).daftar.length === 2, 'tersimpan'); cek(await p.locator('.pilihan-bulu input:disabled').count() === 2, 'warna saudara bisa dipilih'); return p
  },
  async 'enam anak: tombol tambah hilang'() {
    const p = await buka(b, V, { layar: { nama: 'ortu' } }); for (const n of ['Umar', 'Hana', 'Zaid', 'Salman', 'Fathir']) await tambah(p, n); cek(await p.getByRole('button', { name: 'Tambah anak' }).count() === 0, 'masih ada'); const k = await baca(p, 'anak'); cek(new Set(k.daftar.map((a) => a.bulu)).size === 6, 'warna kembar'); await p.getByText('Anak 1').waitFor(); return p
  },
  async 'menghapus: harus mengetik nama, saudaranya utuh'() {
    const p = await buka(b, V, { isi: { ...DUA, 'untai:anak': { ...DUA['untai:anak'], aktif: 2 }, 'untai:2:kemajuan:114': tuntas(6), 'untai:2:murojaah': CONTOH['untai:murojaah'] }, layar: { nama: 'ortu' } }); const lama = await baca(p, 'murojaah')
    await tekan(p, 'Ubah Umar'); await tekan(p, 'Hapus Umar'); cek(await p.getByRole('button', { name: 'Hapus Umar' }).isDisabled(), 'langsung aktif'); await p.getByLabel(/^Ketik/).fill('Aisyah'); cek(await p.getByRole('button', { name: 'Hapus Umar' }).isDisabled(), 'nama lain diterima')
    await p.getByLabel(/^Ketik/).fill('umar'); await tekan(p, 'Hapus Umar'); await judul(p, 'Jadwal murojaah'); cek((await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('untai:2:')))).length === 0, 'sisa data')
    cek(JSON.stringify(await baca(p, 'murojaah')) === JSON.stringify(lama), 'Aisyah berubah'); await tekan(p, 'Kembali ke beranda'); await judul(p, 'Hai, Aisyah!'); return p
  },
  async 'anak satu-satunya tidak bisa dihapus'() { const p = await buka(b, V, { layar: { nama: 'profil', id: 1 } }); await tekan(p, 'Simpan'); cek(await p.getByRole('button', { name: /Hapus/ }).count() === 0, 'ada tombol hapus'); return p },
  async 'daftar anak rusak: aplikasi tetap terbuka dengan kemajuan lama'() { const p = await buka(b, V, { baru: true, isi: { ...CONTOH, 'untai:anak': { daftar: 'x' }, 'untai:pengingat': 5 } }); await tekan(p, 'Mulai bermain'); await tekan(p, 'Perempuan'); await judul(p, 'Untai'); await p.getByRole('button', { name: 'Murojaah An-Nas' }).waitFor(); return p },
  async 'kenalan: memilih tokoh sekali, lalu tidak ditanya lagi'() {
    const p = await buka(b, V, { baru: true }); await tekan(p, 'Mulai bermain'); await judul(p, 'Assalamualaikum!'); await tekan(p, 'Laki-laki'); await judul(p, 'Untai'); cek((await baca(p, 'anak')).daftar[0].rupa === 'putra', 'rupa'); await p.reload(); await tekan(p, 'Mulai bermain'); await judul(p, 'Untai')
    await p.getByText('belum punya sarang').waitFor(); return p
  },
  async 'mengubah tokoh di profil langsung terlihat di beranda'() {
    const p = await buka(b, V, { isi: DUA, layar: { nama: 'profil', id: 1 } }); await p.getByText('Laki-laki').click(); await tekan(p, 'Simpan'); await p.waitForTimeout(200); cek((await baca(p, 'anak')).daftar[0].rupa === 'putra', 'rupa'); return p
  },
  async 'kalender: tautan Google berulang setiap hari dan berkas .ics terunduh'() {
    const p = await buka(b, V, { isi: DUA, layar: { nama: 'ortu' } }); await p.getByLabel('Ingatkan pukul').fill('17:15'); const t = new URL(await p.getByRole('link', { name: 'Google Calendar' }).getAttribute('href')); cek(/T171500\/\d+T173000$/.test(t.searchParams.get('dates')) && t.searchParams.get('recur') === 'RRULE:FREQ=DAILY', String(t))
    const [d] = await Promise.all([p.waitForEvent('download'), tekan(p, 'iPhone dan kalender lain')]); const isi = readFileSync(await d.path(), 'utf8'); cek(d.suggestedFilename() === 'murojaah-untai.ics' && isi.includes('T171500') && !/Aisyah|Umar/.test(isi + t), 'isi'); return p
  },
}
let buruk = 0
await Promise.all(Object.entries(uji).map(async ([n, f]) => { try { const p = await f(); if (p.galat.length) throw new Error('galat konsol: ' + p.galat[0]); console.log('LULUS', n) } catch (e) { buruk++; console.log('GAGAL', n, '|', e.message.split('\n').slice(0, 4).join(' ')) } }))
await b.close(); process.exitCode = buruk ? 1 : 0
