// Beban saat halaman didiamkan, dengan prosesor diperlambat 4 kali (kira-kira HP murah). Hanya mengukur, tidak ada lulus atau gagal.
// Jalankan sendirian: npm run uji -- beban
import { mulai, buka, CONTOH } from './alat.mjs'
const b = await mulai()
async function ukur(nama, layar) {
  const p = await buka(b, { width: 360, height: 740 }, { isi: CONTOH, layar, skala: 2 }); const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await c.send('Performance.enable'); await p.waitForTimeout(3500)
  const baca = async () => Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value])); const a = await baca(); await p.waitForTimeout(5000); const z = await baca()
  console.log(nama.padEnd(34), 'sibuk', ((z.TaskDuration - a.TaskDuration) / 5 * 100).toFixed(1) + '%', '| hitung gaya', z.RecalcStyleCount - a.RecalcStyleCount, '| tata letak', z.LayoutCount - a.LayoutCount); await p.context().close()
}
const H = { nama: 'beranda' }, M = { nama: 'main', surah: 114, latihan: 'hafalan', dari: 0, ke: 1 }
CONTOH['untai:taman'] = ['balon', 'kincir', 'semangka', 'kereta', 'bungamatahari', 'katak', 'pesawat', 'pohonapel', 'sepeda', 'ikan', 'tenda', 'tulip', 'perahu', 'merpati', 'landak', 'payung', 'lentera', 'nanas', 'roket', 'rumahpohon', 'stroberi', 'ketupat', 'capung', 'kaktus']
await ukur('beranda', H); await ukur('permainan', M); await ukur('taman penuh', { nama: 'taman' })
await b.close()
