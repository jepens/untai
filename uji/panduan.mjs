// Halaman Panduan: tampil setiap kali aplikasi dibuka, tiga pintunya, daftar isi, dan isinya yang harus cocok dengan aplikasi.
import { readdirSync, readFileSync } from 'node:fs'
import { mulai, buka, data, inti, url, CONTOH } from './alat.mjs'
const b = await mulai(); const V = { width: 360, height: 740 }, DATAR = { width: 740, height: 360 }
const LAYAR = { nama: 'panduan', dariOrtu: false }
const cek = (s, m) => { if (!s) throw new Error(m) }
const tekan = (p, name) => p.getByRole('button', { name, exact: true }).click()
const terbuka = (p) => p.locator('.panduan .isi-panduan').waitFor()
const KODE = new URL('../src/komponen/', import.meta.url)
const pembuka = (p) => p.locator('.panduan.pembuka').waitFor()
const ditatas = async (p, m) => cek(await p.evaluate(() => scrollY) === 0, m + ' tidak mulai dari atas')
const uji = {
  async 'setiap kali dibuka: panduan dulu, lalu Sarang, dan tokohnya cukup dipilih sekali'() {
    const p = await buka(b, V, { baru: true }); await pembuka(p); cek(await p.getByRole('button', { name: 'Kembali' }).count() === 0, 'ada tombol kembali'); await p.evaluate(() => scrollTo(0, 5000)); await tekan(p, 'Mulai bermain')
    await p.getByRole('heading', { name: 'Assalamualaikum!' }).waitFor(); await ditatas(p, 'pilih tokoh'); await tekan(p, 'Laki-laki'); await p.locator('.dahan').waitFor()
    for (let i = 0; i < 2; i++) { await p.goto(url); await pembuka(p); await tekan(p, 'Mulai bermain'); await p.locator('.dahan').waitFor() } return p
  },
  async 'sudah punya kemajuan: panduan, lalu Sarang dengan kemajuannya'() {
    const p = await buka(b, V, { isi: CONTOH, pembuka: true }); await pembuka(p); await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await tekan(p, 'Mulai bermain'); await p.getByRole('button', { name: 'Murojaah An-Nas' }).waitFor(); await ditatas(p, 'Sarang'); return p
  },
  async 'beberapa anak: panduan dulu, lalu tetap ditanya siapa yang bermain'() {
    const p = await buka(b, V, { isi: { 'untai:anak': { daftar: [{ id: 1, nama: 'Aisyah', bulu: 'secang' }, { id: 2, nama: 'Umar', bulu: 'daun' }], aktif: 1 } }, pembuka: true }); await pembuka(p); await tekan(p, 'Mulai bermain'); await p.getByRole('button', { name: /Umar/ }).click(); await p.getByRole('button', { name: 'Umar, ganti anak' }).waitFor(); return p
  },
  async 'dari panduan pembuka ke Ayah Bunda, lalu kembali ke panduan'() {
    const p = await buka(b, V, { baru: true }); await pembuka(p); await tekan(p, 'Buka Ayah Bunda'); await p.getByRole('heading', { name: 'Pindah HP' }).waitFor(); await tekan(p, 'Buka panduan'); await terbuka(p); await tekan(p, 'Kembali'); await tekan(p, 'Kembali ke beranda'); await pembuka(p); await tekan(p, 'Mulai bermain'); await p.getByRole('heading', { name: 'Assalamualaikum!' }).waitFor(); return p
  },
  async 'dibuka lagi saat Sarang tergulir: panduan tetap mulai dari atas'() {
    const p = await buka(b, V, { baru: true }); await pembuka(p); await tekan(p, 'Mulai bermain'); await tekan(p, 'Perempuan'); await p.locator('.dahan').waitFor()
    // Diulang, karena browser tidak selalu mengembalikan posisi gulir pada saat yang sama. Tanpa penanda (null): halaman yang dibuka dari versi lama.
    // Jedanya lebih dari satu detik: Chrome baru mencatat posisi gulir beberapa saat setelah halaman digulir.
    for (let i = 0; i < 4; i++) { await p.evaluate((lama) => { scrollTo(0, 600); if (lama) history.replaceState(null, '') }, i % 2 === 0); await p.waitForTimeout(1300); await p.reload(); await pembuka(p); await p.waitForTimeout(350); await ditatas(p, 'panduan')
      await p.evaluate(() => scrollTo(0, 3000)); await tekan(p, 'Mulai bermain'); await p.locator('.dahan').waitFor(); await ditatas(p, 'Sarang') }
    return p
  },
  async 'dimuat ulang di tengah permainan: tetap bermain, dan pulang ke Sarang tanpa panduan'() {
    const p = await buka(b, V, { isi: CONTOH, pembuka: true }); await tekan(p, 'Mulai bermain'); await p.getByRole('button', { name: /^Al-Ikhlas/ }).click(); await p.getByRole('heading', { name: 'Al-Ikhlas' }).waitFor(); await p.reload(); await p.getByRole('heading', { name: 'Al-Ikhlas' }).waitFor()
    await tekan(p, 'Kembali ke semua surah'); await p.locator('.dahan').waitFor(); cek(await p.locator('.panduan').count() === 0, 'panduan muncul di tengah bermain'); return p
  },
  async 'kembali dari surah: Sarang tetap di posisi semula'() {
    const p = await buka(b, V, { baru: true }); await pembuka(p); await tekan(p, 'Mulai bermain'); await tekan(p, 'Perempuan'); await p.evaluate(() => scrollTo(0, 500)); await p.waitForTimeout(120); await p.getByRole('button', { name: /^Al-Fil/ }).click(); await p.getByRole('heading', { name: 'Al-Fil' }).waitFor(); await p.goBack(); await p.locator('.dahan').waitFor(); await p.waitForTimeout(300); const y = await p.evaluate(() => scrollY); cek(y === 500, `posisi ${y}`); return p
  },
  async 'tombol Mulai bermain selalu terlihat, dan tidak menutupi akhir panduan'() {
    for (const [width, height] of [[320, 568], [740, 360], [820, 1180], [1920, 1080]]) {
      const p = await buka(b, { width, height }, { baru: true }); await pembuka(p)
      for (const y of [0, 3000, 1e6]) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); const [bawah, lebar, kena] = await p.evaluate(() => { const t = document.querySelector('.penutup-panduan .tombol'), k = t.getBoundingClientRect(); return [k.bottom - innerHeight, document.documentElement.scrollWidth - innerWidth, t.contains(document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2))] }); cek(bawah <= 0 && lebar <= 0 && kena, `${width}x${height} di ${y}: bawah ${bawah}, melebar ${lebar}, kena ${kena}`) }
      const [akhir, bilah] = await p.evaluate(() => [document.querySelector('#panduan-masalah').getBoundingClientRect().bottom, document.querySelector('.penutup-panduan').getBoundingClientRect().top]); cek(akhir <= bilah, `${width}: tertutup ${akhir - bilah}`)
      if (width === 1920) return p; cek(!p.galat.length, p.galat[0])
    }
  },
  async 'layar pertama: buka panduan, kembali, lalu tetap bisa memilih tokoh'() {
    for (const v of [V, DATAR]) { const p = await buka(b, v, { baru: true, pembuka: false }); await tekan(p, 'Panduan'); await terbuka(p); await tekan(p, 'Kembali'); await tekan(p, 'Laki-laki'); await p.getByRole('heading', { name: 'Untai' }).waitFor(); if (v === DATAR) return p; cek(!p.galat.length, p.galat[0]) }
  },
  async 'beranda, juga saat HP mendatar: Mulai bermain dan tombol kembali HP pulang ke beranda'() {
    for (const v of [DATAR, V]) { const p = await buka(b, v, { isi: CONTOH }); await tekan(p, 'Panduan'); await terbuka(p); await tekan(p, 'Mulai bermain'); await p.locator('.dahan').waitFor(); await tekan(p, 'Panduan'); await terbuka(p); await p.goBack(); await p.locator('.dahan').waitFor(); if (v === V) return p }
  },
  async 'Ayah Bunda: bolak-balik tidak menumpuk layar'() {
    const p = await buka(b, V, { isi: CONTOH }); await tekan(p, 'Ayah Bunda'); const n = await p.evaluate(() => history.state.dalam); await tekan(p, 'Buka panduan'); await terbuka(p); await tekan(p, 'Buka Ayah Bunda'); await p.getByRole('heading', { name: 'Pindah HP' }).waitFor(); cek(await p.evaluate(() => history.state.dalam) === n, 'menumpuk')
    await tekan(p, 'Kembali ke beranda'); await tekan(p, 'Panduan'); await terbuka(p); await tekan(p, 'Buka Ayah Bunda'); await tekan(p, 'Kembali ke beranda'); await p.locator('.dahan').waitFor(); return p
  },
  async 'daftar isi: tiap tombol sampai ke bagiannya, lalu kembali ke daftar isi'() {
    const p = await buka(b, V, { layar: LAYAR }); await p.emulateMedia({ reducedMotion: 'reduce' }); cek(await p.locator('.ke-daftar-isi').count() === 0, 'jalan pintas muncul terlalu awal')
    const nama = await p.locator('.isi-panduan button').allInnerTexts(); cek(nama.length === 6, nama.join())
    for (const n of nama) {
      await tekan(p, n); await p.locator('.ke-daftar-isi').waitFor()
      const [atas, judul] = await p.evaluate(() => [document.querySelector('.panduan .atas').getBoundingClientRect().bottom, document.activeElement.querySelector('h2').getBoundingClientRect().top]); cek(judul >= atas && judul < 160 || await p.evaluate(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 2), `${n}: judul di ${judul}, kepala sampai ${atas}`)
      await tekan(p, 'Daftar isi'); await p.locator('.ke-daftar-isi').waitFor({ state: 'detached' })
    }
    return p
  },
  async 'nama tombol yang disebut benar-benar ada di aplikasi'() {
    const p = await buka(b, V, { layar: LAYAR }); const kode = readdirSync(KODE).filter((f) => !/^(Panduan|Cuplikan)/.test(f)).map((f) => readFileSync(new URL(f, KODE), 'utf8')).join('\n')
    const nama = [...new Set(await p.locator('.nama-tombol').evaluateAll((n) => n.map((x) => x.textContent)))]; const hilang = nama.filter((n) => !kode.includes(`>${n}<`) && !kode.includes(`'${n}'`) && !new RegExp(`>\\s*${n}\\s*<`).test(kode)); cek(nama.length > 12 && !hilang.length, `tidak ada: ${hilang.join(', ')} dari ${nama.length}`); return p
  },
  async 'teks ayat di gambar sama dengan data, dan tidak ada yang menutupinya'() {
    for (const [width, height] of [[320, 568], [360, 740], [820, 1180]]) {
      const p = await buka(b, { width, height }, { layar: LAYAR }); const s = data(114); const sah = new Set([...s.ayat.flatMap((a) => a.kata.map((k) => inti(k.teks))), ...s.ayat.map((a) => inti(a.kata.map((k) => k.teks).join(' ')))])
      const r = await p.evaluate(() => { const kena = []; const teks = []; for (const m of document.querySelectorAll('.cuplikan .manik, .cuplikan .keping')) { m.scrollIntoView({ block: 'center' }); if (m.textContent.trim()) teks.push(m.textContent); const x = m.getBoundingClientRect(); for (const [a, c] of [[.5, .5], [.15, .5], [.85, .5], [.5, .15], [.5, .85]]) { const e = document.elementFromPoint(x.left + x.width * a, x.top + x.height * c); if (!m.contains(e) || e.closest('.telunjuk')) kena.push(`${m.textContent} ${e?.getAttribute('class')}`) } } return { kena, teks } })
      cek(r.teks.length > 25 && r.teks.every((t) => sah.has(inti(t))), 'teks: ' + r.teks.filter((t) => !sah.has(inti(t)))); cek(!r.kena.length, `${width}: ${r.kena.slice(0, 3).join(' | ')}`)
      // Isi kartu tidak boleh keluar dari kartunya, walaupun halamannya sendiri tidak melebar.
      const luber = await p.evaluate(() => { document.querySelectorAll('.panduan details').forEach((d) => { d.open = true }); return [...document.querySelectorAll('.panduan section')].flatMap((s) => { const k = s.getBoundingClientRect(); return [...s.querySelectorAll('*')].filter((e) => !e.closest('svg') && e.getBoundingClientRect().right > k.right - 8).map((e) => `${s.id} ${e.className || e.tagName}`) }) }); cek(!luber.length, `${width} keluar kartu: ${luber.slice(0, 3)}`)
      if (width === 820) return p; cek(!p.galat.length, p.galat[0])
    }
  },
  async 'langkah memasang ikon mengikuti jenis HP'() {
    for (const [ua, ada] of [['Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1', 'iPhone dan iPad'], ['Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/143.0.0.0 Mobile Safari/537.36', 'HP Android']]) {
      const p = await buka(b, V, { layar: LAYAR, atur: (c) => c.addInitScript((u) => Object.defineProperty(navigator, 'userAgent', { get: () => u }), ua) }); const t = await p.locator('#panduan-siapkan details[open] summary').allInnerTexts(); cek(t.length === 1 && t[0] === ada, `${ada}: ${t}`); if (ada === 'HP Android') return p
    }
  },
}
let buruk = 0
await Promise.all(Object.entries(uji).map(async ([n, f]) => { try { const p = await f(); if (p.galat.length) throw new Error('galat konsol: ' + p.galat[0]); console.log('LULUS', n) } catch (e) { buruk++; console.log('GAGAL', n, '|', e.message.split('\n').slice(0, 4).join(' ')) } }))
await b.close(); process.exitCode = buruk ? 1 : 0
