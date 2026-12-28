// Setiap ayat di setiap latihan, di delapan ukuran layar: tidak boleh melebar, dan permainan harus muat tanpa menggulir.
// Angka 1 atau 2 di belakang namanya menjalankan separuh ukuran saja, supaya bisa dibagi dua.
import { mulai, buka, CONTOH, JUMLAH_AYAT } from './alat.mjs'
const V = { mini: [320, 568], kecil: [360, 600], hp: [360, 740], besar: [412, 915], datar: [740, 360], tablet: [820, 1180], laptop: [1366, 768], monitor: [1920, 1080] }
const b = await mulai(); let buruk = 0
await Promise.all(Object.entries(V).filter((_, i) => !process.argv[2] || i % 2 === +process.argv[2] - 1).map(async ([nama, [width, height]]) => {
  const N = [[1, 'Aisyah', 'secang'], [2, 'Umar', 'daun'], [3, 'Muhammad Fathir', 'laut'], [4, 'Abdurrahmaniyyah', 'manggis'], [5, 'Zaid', 'kunyit'], [6, 'Salman', 'kapas']].map(([id, nama, bulu]) => ({ id, nama, bulu }))
  const p = await buka(b, { width, height }, { isi: { ...CONTOH, 'untai:anak': { daftar: N, aktif: 4 } } })
  const r = await p.evaluate(async (S) => {
    const jeda = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    const pergi = async (l) => { history.pushState(l, ''); dispatchEvent(new PopStateEvent('popstate')); await jeda() }
    const ukur = () => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]
    const melebar = [], gulir = []; let ke = 0, jumlah = 0, gagalSuara = 0; const luput = []
    // Suara sengaja digagalkan. Pesannya datang belakangan, jadi ditunggu dulu supaya keadaan tertinggi ikut terukur.
    const tungguPesan = async (n) => { for (let i = 0; i < 120; i++) { if (document.querySelector('.main').textContent.includes('Suara belum bisa')) { gagalSuara++; await jeda(); return } await new Promise((r) => setTimeout(r, 10)) } luput.push(n) }
    const catat = (n, bolehGulir) => { jumlah++; const [x, y] = ukur(); if (x > 0) melebar.push(`${n} ${x}px`); if (!bolehGulir && y > 0) gulir.push([n, y]) }
    for (const l of [{ nama: 'beranda' }, { nama: 'ortu' }, { nama: 'anak' }, { nama: 'taman' }, { nama: 'panduan', dariOrtu: false }, { nama: 'profil' }, { nama: 'profil', id: 4 }, { nama: 'kirim' }, { nama: 'terima' }]) { await pergi(l); catat(l.nama, true) }
    for (const [s, n] of Object.entries(S)) {
      const surah = +s
      await pergi({ nama: 'surah', surah }); catat(`surah ${s}`, true)
      if (document.querySelector('.kendali').getBoundingClientRect().bottom > innerHeight + 1) melebar.push(`surah ${s}: tombol mulai tidak terlihat`)
      await pergi({ nama: 'setoran', surah, dariSurah: false }); catat(`setoran ${s}`, true)
      await pergi({ nama: 'selesai', surah, latihan: 'hafalan', catatan: Array.from({ length: n }, (_, i) => ({ ayat: i + 1, hasil: i % 2 ? 'dibantu' : 'mandiri', salah: 1, detik: 9 })) }); catat(`selesai ${s}`, true)
      if (surah === 1 || surah === 105) { await pergi({ nama: 'setoran', surah, dariSurah: false }); [...document.querySelectorAll('.tombol')].find((t) => t.textContent === 'Lancar').click(); await jeda(); catat(`setoran-hasil ${s}`, true) }
      for (const latihan of ['tirukan', 'lengkapi', 'bayangan', 'hafalan', 'sambung'])
        for (let dari = 0; dari < n - (latihan === 'sambung' ? 1 : 0); dari++) {
          await pergi({ nama: 'main', surah, latihan, dari, ke: ++ke }); catat(`${latihan} ${s}:${dari + 1}`)
          if (latihan === 'hafalan') continue
          if (latihan === 'lengkapi' || latihan === 'sambung') { const t = [...document.querySelectorAll('.keranjang .tombol')].find((t) => ['Dengarkan', 'Berhenti'].includes(t.textContent)); if (!t) { luput.push(`tanpa tombol ${latihan} ${s}:${dari + 1}`); continue } if (t.textContent === 'Dengarkan') t.click() }
          await tungguPesan(`${latihan} ${s}:${dari + 1}`); catat(`${latihan} ${s}:${dari + 1} suara gagal`)
          if (latihan === 'bayangan') { document.querySelector('.keranjang .utama').click(); await jeda(); catat(`bayangan-susun ${s}:${dari + 1}`) }
        }
    }
    gulir.sort((a, b) => b[1] - a[1])
    return { jumlah, gagalSuara, luput: luput.slice(0, 3), melebar, gulir: gulir.length, terparah: gulir.slice(0, 6).map((g) => g.join(' ')) }
  }, JUMLAH_AYAT)
  const ok = !r.melebar.length && !r.gulir && !r.luput.length && !p.galat.length; if (!ok) buruk++
  console.log(ok ? 'LULUS' : 'GAGAL', nama, JSON.stringify(r), ...p.galat.slice(0, 2))
}))
await b.close(); process.exitCode = buruk ? 1 : 0
