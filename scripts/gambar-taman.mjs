// Memotret taman 3D untuk halaman Panduan: src/gambar/taman.webp. Pakai: npm run gambar (butuh Chrome).
// Jalankan lagi kalau bentuk taman, hewan, atau hiasannya berubah.
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const [LEBAR, TINGGI] = [420, 290]
const vite = await createServer({ logLevel: 'error', server: { port: 5195, host: '127.0.0.1' } })
await vite.listen()
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' })
try {
  const p = await b.newPage({ viewport: { width: 480, height: 760 }, deviceScaleFactor: 2, reducedMotion: 'reduce', serviceWorkers: 'block' })
  await p.clock.setFixedTime(new Date(2026, 0, 5, 9, 0)) // siang
  await p.goto(vite.resolvedUrls.local[0])
  const { SEMUA_HIASAN } = await vite.environments.ssr.runner.import('/src/game/taman.ts')
  await p.evaluate((hiasan) => {
    localStorage['untai:anak'] = JSON.stringify({ daftar: [{ id: 1, nama: '', bulu: 'kunyit', rupa: 'putri' }], aktif: 1 })
    localStorage['untai:taman'] = JSON.stringify(hiasan)
    localStorage['untai:murojaah'] = JSON.stringify(Object.fromEntries([1, 114, 113, 112, 107, 105, 110, 104].map((n) => [n, { tingkat: 0, jatuhTempo: '2026-02-01', terakhir: '2026-01-04' }])))
    history.pushState({ nama: 'taman' }, '')
  }, SEMUA_HIASAN)
  await p.reload()
  await p.locator('.kebun-3d.siap canvas').waitFor()
  await p.addStyleTag({ content: '.atas, .putar-taman, .sebutan, .kendali { visibility: hidden !important; }' })
  await p.waitForTimeout(1500)
  const k = await p.locator('.kebun-3d canvas').boundingBox()
  const png = await p.screenshot({ clip: { x: k.x + (k.width - LEBAR) / 2, y: k.y + Number(process.argv[2] ?? 150), width: LEBAR, height: TINGGI } })
  const webp = await p.evaluate(async (isi) => {
    const g = await createImageBitmap(await (await fetch(`data:image/png;base64,${isi}`)).blob())
    const c = Object.assign(document.createElement('canvas'), { width: g.width, height: g.height })
    c.getContext('2d').drawImage(g, 0, 0)
    return c.toDataURL('image/webp', 0.8).split(',')[1]
  }, png.toString('base64'))
  writeFileSync('src/gambar/taman.webp', Buffer.from(webp, 'base64'))
  console.log(`src/gambar/taman.webp siap, ${Math.round((webp.length * 3) / 4 / 1024)} KB.`)
} finally {
  await b.close()
  await vite.close()
}
