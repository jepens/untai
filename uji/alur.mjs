// Jalur belajar: latihan, setor, jadwal murojaah, tombol kembali, dan data yang rusak.
import { readFileSync } from 'node:fs'
import { mulai, buka, data, inti, tuntas, url, CONTOH } from './alat.mjs'
const b = await mulai(); const V = { width: 360, height: 740 }
const tekan = (p, name, exact = false) => p.getByRole('button', { name, exact }).click()
const ada = (p, name) => p.getByRole('button', { name }).waitFor()
const judul = (p, name) => p.getByRole('heading', { name }).waitFor()
const pilih = async (p, teks) => { const k = p.locator('.keping:not(.terpakai)'); const i = (await k.allInnerTexts()).map(inti).indexOf(inti(teks)); if (i < 0) throw new Error('keping tidak ada: ' + teks); await k.nth(i).click() }
const teksAyat = (a) => a.kata.map((k) => k.teks).join(' ')
const cek = (syarat, pesan) => { if (!syarat) throw new Error(pesan) }
/** Memainkan satu latihan kata sampai selesai dengan jawaban dari data. */
async function main(p, surah, latihan) {
  const s = data(surah), daftar = latihan === 'sambung' ? s.ayat.slice(1) : s.ayat
  for (const [n, a] of daftar.entries()) {
    if (latihan === 'bayangan') await tekan(p, 'Susun ayat ini')
    if (latihan === 'sambung') await pilih(p, teksAyat(a))
    else while (await p.locator('.lubang.aktif').count()) { const i = await p.locator('.lubang').evaluateAll((l) => l.findIndex((x) => x.classList.contains('aktif'))); await pilih(p, a.kata[i].teks) }
    await tekan(p, n === daftar.length - 1 ? 'Lihat hasilnya' : 'Ayat berikutnya')
  }
}
const uji = {
  async 'jalur penuh Al-Kausar: 5 latihan, setor, besok murojaah, lalu 3 hari'() {
    const p = await buka(b, V); await p.clock.install({ time: new Date(2026, 11, 28, 20, 0) }); await p.reload()
    await tekan(p, /Al-Kausar/); await tekan(p, 'Mulai menirukan')
    for (let i = 0; i < 3; i++) await tekan(p, i === 2 ? 'Selesai' : 'Ayat berikutnya')
    await judul(p, 'Al-Kausar sudah kamu tirukan')
    for (const [l, t, j] of [['lengkapi', 'Lengkapi kata', 'sudah lengkap'], ['bayangan', 'Susun ayat', 'sudah terangkai'], ['hafalan', 'Susun dari hafalan', 'sudah terangkai'], ['sambung', 'Sambung ayat', 'sudah tersambung']]) {
      await tekan(p, `Lanjut: ${t}`, true); await main(p, 108, l); await judul(p, `Al-Kausar ${j}`)
    }
    await tekan(p, 'Setor ke Ayah Bunda'); await tekan(p, 'Lancar'); await judul(p, 'Alhamdulillah, Al-Kausar lancar')
    cek((await p.locator('.setoran-hasil p').innerText()).includes('besok, Selasa, 29 Desember'), 'tanggal: ' + await p.locator('.setoran-hasil p').innerText())
    await tekan(p, 'Selesai'); await tekan(p, 'Kembali ke semua surah')
    cek((await p.getByRole('button', { name: /Al-Kausar/ }).innerText()).includes('besok'), 'label besok'); cek(await p.locator('.manyar-sarang').count() === 1, 'burung penghuni')
    await p.clock.setSystemTime(new Date(2026, 11, 29, 6, 0)); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await tekan(p, 'Murojaah Al-Kausar'); await tekan(p, 'Lancar')
    cek((await p.locator('.setoran-hasil p').innerText()).includes('3 hari lagi, Jumat, 1 Januari'), await p.locator('.setoran-hasil p').innerText()); return p
  },
  async 'perlu diulang: jadwal ke besok, lalu Batalkan mengembalikan jadwal lama'() {
    const p = await buka(b, V, { isi: CONTOH }); await tekan(p, 'Murojaah An-Nas'); const lama = await p.evaluate(() => localStorage['untai:murojaah'])
    await tekan(p, 'Perlu diulang'); await judul(p, 'Tidak apa-apa'); cek(await p.evaluate(() => localStorage['untai:murojaah']) !== lama, 'tidak berubah')
    await tekan(p, 'Batalkan penilaian'); await ada(p, 'Lancar'); cek(JSON.stringify(JSON.parse(await p.evaluate(() => localStorage['untai:murojaah']))[114]) === JSON.stringify(JSON.parse(lama)[114]), 'tidak kembali'); return p
  },
  async 'perlu diulang untuk surah baru: tidak masuk jadwal, lalu ke latihannya'() {
    const p = await buka(b, V); await tekan(p, /Al-Ikhlas/); await tekan(p, 'Setor hafalan ke Ayah Bunda'); await tekan(p, 'Perlu diulang'); await tekan(p, 'Latihan Al-Ikhlas')
    await judul(p, 'Al-Ikhlas'); await tekan(p, 'Kembali ke semua surah'); await judul(p, 'Untai'); cek(await p.evaluate(() => localStorage['untai:murojaah']) === '{}', 'masuk jadwal'); return p
  },
  async 'tombol kembali: main, surah, beranda'() {
    const p = await buka(b, V); await tekan(p, /An-Nasr/); await tekan(p, 'Mulai menirukan'); await p.goBack(); await judul(p, 'An-Nasr'); await p.goBack(); await judul(p, 'Untai'); return p
  },
  async 'lengkapi: kata hilang tidak bocor, salah dua kali ditunjukkan'() {
    const p = await buka(b, V, { layar: { nama: 'main', surah: 109, latihan: 'lengkapi', dari: 1, ke: 1 } }); const a = data(109).ayat[1]
    const kosong = await p.locator('.lubang.aktif, .lubang.kosong').allInnerTexts(); cek(kosong.length === 2 && kosong.every((t) => !t.trim()), 'bocor: ' + kosong)
    const i = await p.locator('.lubang').evaluateAll((l) => l.findIndex((x) => x.classList.contains('aktif'))); const benar = inti(a.kata[i].teks)
    for (let k = 0; k < 2; k++) { const t = (await p.locator('.keping').allInnerTexts()).map(inti); await p.locator('.keping').nth(t.findIndex((x) => x !== benar)).click() }
    cek(inti(await p.locator('.keping.petunjuk').innerText()) === benar, 'petunjuk'); cek(await p.locator('.lubang.baru').count() === 0, 'kata salah masuk'); return p
  },
  async 'sambung: jawaban tidak terlihat di untaian, salah tidak memajukan'() {
    const p = await buka(b, V, { layar: { nama: 'main', surah: 114, latihan: 'sambung', dari: 2, ke: 1 } }); const s = data(114)
    cek(inti((await p.locator('.manik').allInnerTexts()).join(' ')) === inti(teksAyat(s.ayat[2])), 'untaian bukan ayat 3'); const benar = inti(teksAyat(s.ayat[3]))
    const t = (await p.locator('.keping').allInnerTexts()).map(inti); await p.locator('.keping').nth(t.findIndex((x) => x !== benar)).click(); await p.getByText('Hampir! Coba yang lain.').waitFor(); cek(await p.getByRole('button', { name: 'Ayat berikutnya' }).count() === 0, 'maju')
    await pilih(p, benar); await ada(p, 'Ayat berikutnya'); cek(inti((await p.locator('.manik').allInnerTexts()).join(' ')) === benar, 'ayat 4 tidak tampil'); return p
  },
  async 'hafalan: tidak ada Dengarkan dan kata tidak bocor'() {
    const p = await buka(b, V, { layar: { nama: 'main', surah: 1, latihan: 'hafalan', dari: 6, ke: 1 } }); cek(!await p.getByRole('button', { name: 'Dengarkan' }).count(), 'Dengarkan'); cek(!(await p.locator('.untaian').innerText()).trim(), 'bocor'); cek(await p.locator('.keping').count() === 11, 'keping'); return p
  },
  async 'kemajuan dari prototipe lama tetap terbaca'() {
    const p = await buka(b, V, { isi: { 'untai:kemajuan:114': { bayangan: { 1: 'mandiri', 2: 'dibantu' }, hafalan: {} } } }); cek((await p.getByRole('button', { name: /An-Nas(?!r)/ }).last().textContent()).includes('latihan 6 persen') || (await p.locator('.dahan li').nth(1).textContent()).includes('persen'), 'hilang'); cek(await p.locator('.dahan li').nth(1).locator('.sarang-isi').count() === 1, 'sarang kosong'); return p
  },
  async 'sarang penuh: beranda mengajak setor'() { const p = await buka(b, V, { isi: { 'untai:kemajuan:112': tuntas(4) } }); await tekan(p, 'Setor ke Ayah Bunda'); await p.getByText('Setor Al-Ikhlas').waitFor(); return p },
  async 'data rusak tidak membuat layar kosong'() {
    const c = await b.newContext({ viewport: V }); const p = await c.newPage(); p.setDefaultTimeout(10000); p.galat = []; p.on('pageerror', (e) => p.galat.push(e.message)); await p.goto(url)
    await p.evaluate(() => { localStorage['untai:kemajuan:114'] = '{rusak'; localStorage['untai:murojaah'] = 'null'; history.pushState({ nama: 'main', surah: 999, latihan: 'x', dari: 40 }, '') }); await p.reload(); await tekan(p, 'Mulai bermain'); await judul(p, 'Assalamualaikum!'); return p
  },
  async 'selesai lalu dimuat ulang: hasil tetap ada'() {
    const p = await buka(b, V, { layar: { nama: 'main', surah: 114, latihan: 'hafalan', dari: 4, ke: 1 } }); const s = data(114)
    for (const [n, a] of s.ayat.slice(4).entries()) { for (const k of a.kata) await pilih(p, k.teks); await tekan(p, n ? 'Lihat hasilnya' : 'Ayat berikutnya') }
    await judul(p, 'Ayat 5 sampai 6 sudah terangkai'); await p.reload(); await judul(p, 'Ayat 5 sampai 6 sudah terangkai'); return p
  },
  async 'donasi: hanya di Ayah Bunda, dan hanya kalau link-nya sudah diisi'() {
    const tautan = /tautan: '([^']*)' }/.exec(readFileSync(new URL('../src/donasi.ts', import.meta.url), 'utf8'))[1], donasi = (p) => p.getByText(/donasi|saweria/i)
    const p = await buka(b, V, { isi: CONTOH, pembuka: true }); await p.locator('.panduan.pembuka').waitFor(); cek(await donasi(p).count() === 0, 'ada di Panduan'); await tekan(p, 'Mulai bermain'); await p.locator('.dahan').waitFor(); cek(await donasi(p).count() === 0, 'ada di beranda')
    await tekan(p, 'Ayah Bunda', true); await judul(p, 'Tentang aplikasi ini'); const tombol = p.getByRole('link', { name: /^Donasi lewat/ })
    if (tautan) cek(await tombol.getAttribute('href') === tautan, 'alamat donasi'); else cek(await donasi(p).count() === 0, 'tampil padahal link-nya kosong')
    return p
  },
}
let buruk = 0
await Promise.all(Object.entries(uji).map(async ([n, f]) => { try { const p = await f(); if (p.galat.length) throw new Error('galat konsol: ' + p.galat[0]); console.log('LULUS', n) } catch (e) { buruk++; console.log('GAGAL', n, '|', e.message.split('\n').slice(0, 3).join(' ')) } }))
await b.close(); process.exitCode = buruk ? 1 : 0
