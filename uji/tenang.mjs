// Pengaturan "kurangi gerakan" di HP harus menghentikan animasi hiasan.
import { mulai, buka } from './alat.mjs'
const b = await mulai(); let buruk = 0
const hitung = (p) => p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().iterations === Infinity).length)
for (const [n, layar] of [['beranda', { nama: 'beranda' }], ['permainan', { nama: 'main', surah: 109, latihan: 'hafalan', dari: 1, ke: 1 }]]) {
  const p = await buka(b, { width: 360, height: 740 }, { layar }); const biasa = await hitung(p)
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.waitForTimeout(300); const tenang = await hitung(p)
  const ok = biasa > 0 && tenang === 0; if (!ok) buruk++; console.log(ok ? 'LULUS' : 'GAGAL', n, `biasa ${biasa}, kurangi gerakan ${tenang}`)
}
await b.close(); process.exitCode = buruk ? 1 : 0
