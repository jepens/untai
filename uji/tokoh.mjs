// Aturan adab: selama ayat dibacakan tidak ada tokoh atau hiasan yang bergerak, dan tidak ada apa pun yang menutupi teks ayat.
import { mulai, buka, JUMLAH_AYAT } from './alat.mjs'
const b = await mulai()
const gerak = (p) => p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName + ':' + (a.effect.target.getAttribute('class') ?? '')))
let buruk = 0; const lapor = (n, ok, ket = '') => { if (!ok) buruk++; console.log(ok ? 'LULUS' : 'GAGAL', n, ket) }
const tugas = [
  ...[['tirukan', 104, 1], ['bayangan', 109, 1]].map(([latihan, surah, dari]) => async () => {
    const p = await buka(b, { width: 360, height: 740 }, { tanpaSuara: false, layar: { nama: 'main', surah, latihan, dari, ke: 1 } }); await p.getByRole('button', { name: 'Berhenti' }).waitFor({ timeout: 15000 }); await p.waitForTimeout(900); const saat = await gerak(p); const simak = await p.locator('.teman .kedip').count()
    await p.getByRole('button', { name: 'Berhenti' }).click(); await p.waitForTimeout(300); const sesudah = await gerak(p); lapor(`${latihan}: semua diam selama ayat dibacakan`, !saat.length && simak === 0 && sesudah.length > 0, `bergerak saat dibacakan: ${saat.length} ${saat.slice(0, 2)}, sesudahnya: ${sesudah.length}`)
  }),
  ...Object.entries({ hp: [360, 740], mini: [320, 568], datar: [740, 360], laptop: [1366, 768] }).map(([n, [width, height]]) => async () => {
    const p = await buka(b, { width, height }, { layar: { nama: 'beranda' } })
    const r = await p.evaluate(async (S) => {
      const jeda = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const kena = []; let jumlah = 0, titik = 0, ke = 0
      for (const [s, n] of Object.entries(S)) for (const latihan of ['tirukan', 'lengkapi', 'bayangan', 'sambung']) for (let dari = 0; dari < n - (latihan === 'sambung' ? 1 : 0); dari++) {
        history.pushState({ nama: 'main', surah: +s, latihan, dari, ke: ++ke }, ''); dispatchEvent(new PopStateEvent('popstate')); await jeda(); jumlah++
        // Burung yang sedang hinggap dibekukan di awal geraknya, saat paling jauh dari tempatnya.
        for (const a of document.getAnimations()) if (a.animationName === 'hinggap') { a.pause(); a.currentTime = 0 }
        // Lima titik di tiap manik, keping, dan arti: yang paling atas harus elemen itu sendiri.
        for (const m of document.querySelectorAll('.lubang.terisi .manik, .keping:not(.terpakai), .arti')) { const x = m.getBoundingClientRect(); for (const [a, c] of [[.5, .5], [.15, .5], [.85, .5], [.5, .15], [.5, .85]]) { const y = x.top + x.height * c; if (y < 0 || y > innerHeight) continue; titik++; const e = document.elementFromPoint(x.left + x.width * a, y); if (!m.contains(e) && !(e?.closest('.teman') && m.matches('.arti') && a === .15)) kena.push(`${latihan} ${s}:${dari + 1} ${e?.closest('[class]')?.getAttribute('class')}`) } }
      }
      return { jumlah, titik, kena: kena.length, contoh: kena.slice(0, 3) }
    }, JUMLAH_AYAT); lapor(`${n}: tidak ada yang menutupi teks`, !r.kena, JSON.stringify(r)); if (p.galat.length) lapor(n, false, p.galat[0])
  }),
  async () => { // Hiasan boleh disentuh, tetapi tidak membawa anak ke mana-mana.
    const p = await buka(b, { width: 360, height: 740 }, { layar: { nama: 'beranda' } }); const n = await p.evaluate(() => history.length); for (const k of ['.surya', '.awan-1', '.padang .tokoh-anak']) { const x = await p.locator(k).first().boundingBox(); await p.touchscreen.tap(x.x + x.width / 2, x.y + x.height / 2); await p.waitForTimeout(80); if (!await p.locator(`${k} > .lompat`).count()) lapor(`sentuh ${k}`, false) }
    lapor('hiasan melompat saat disentuh, layar tidak berpindah', await p.locator('.dahan').count() === 1 && await p.evaluate(() => history.length) === n)
  },
]
for (let i = 0; i < tugas.length; i += 4) await Promise.all(tugas.slice(i, i + 4).map((f) => f().catch((e) => lapor('galat', false, e.message.split('\n')[0]))))
await b.close(); process.exitCode = buruk ? 1 : 0
