import { expect, test } from 'vitest'
import { SURAH } from '../data/daftar'
import { DUNIA, TERANG_MOTIF } from './warna'
import { teman } from './teman'

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const terang = (w: number[]) => {
  const [r, g, b] = w.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const beda = (a: number[], b: number[]) => {
  const [x, y] = [terang(a), terang(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
const PUTIH = [255, 255, 255]
const NILA = rgb('#1b2a63')

test.each(Object.entries(DUNIA))('dunia %s: semua tulisan terbaca', (_, d) => {
  const motif = rgb(d.tanah).map((v) => v + (255 - v) * TERANG_MOTIF)
  expect(beda(motif, PUTIH)).toBeGreaterThanOrEqual(4.5)
  expect(beda(rgb(d.tua), PUTIH)).toBeGreaterThanOrEqual(4.5)
  for (const l of d.langit) expect(beda(rgb(l), NILA)).toBeGreaterThanOrEqual(4.5)
})

test('tiap surah punya teman dan dunia yang berbeda', () => {
  const siapa = SURAH.map((s) => teman(s.nomor).siapa)
  expect(new Set(siapa).size).toBe(SURAH.length)
  expect(new Set(siapa.map((s) => DUNIA[s].tanah)).size).toBe(SURAH.length)
})
