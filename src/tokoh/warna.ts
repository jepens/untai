import type { CSSProperties } from 'react'
import type { NamaHewan } from './Hewan'

/**
 * Tiap teman tinggal di dunianya sendiri, dan surahnya memakai warna dunia itu.
 * Langit selalu terang supaya tulisan nila terbaca, tanah selalu gelap supaya tulisan putih terbaca (dijaga warna.test.ts).
 */
export type Warna = {
  langit: [atas: string, bawah: string]
  /** Isi dan tepi sarang yang belum dianyam. */
  muda: string
  sedang: string
  /** Panel di bawah permainan, dan pilihan yang sedang aktif di dalamnya. */
  tanah: string
  tua: string
  tepi: 'rumput' | 'ombak' | 'bukit'
}

export const DUNIA: Record<NamaHewan, Warna> = {
  kucing: { langit: ['#bfe6fb', '#fdeaf2'], muda: '#fbd3e0', sedang: '#ec86a8', tanah: '#a5305c', tua: '#7d2045', tepi: 'rumput' },
  kelinci: { langit: ['#ffd9c4', '#fff6dc'], muda: '#ffe0c2', sedang: '#f5a05c', tanah: '#96420f', tua: '#6f2f08', tepi: 'bukit' },
  ayam: { langit: ['#ffc99a', '#fff0d2'], muda: '#ffd2c4', sedang: '#ee7d62', tanah: '#9c2f2a', tua: '#74201d', tepi: 'rumput' },
  domba: { langit: ['#b5e4ff', '#eafbe6'], muda: '#cdf0cf', sedang: '#6cc488', tanah: '#17693f', tua: '#0f4c2d', tepi: 'rumput' },
  kurakura: { langit: ['#aee6f8', '#fff3d6'], muda: '#c4eef5', sedang: '#55bdd2', tanah: '#0c637c', tua: '#07485b', tepi: 'ombak' },
  jerapah: { langit: ['#ffd98a', '#fff4d0'], muda: '#ffeab0', sedang: '#eeb43c', tanah: '#7d4a0b', tua: '#5c3507', tepi: 'rumput' },
  hantu: { langit: ['#c5bbf6', '#f6dcf2'], muda: '#dcd3fa', sedang: '#9c88dd', tanah: '#483293', tua: '#33216f', tepi: 'bukit' },
  bebek: { langit: ['#b3ebee', '#f0fbdf'], muda: '#cbe3fb', sedang: '#6aa9e6', tanah: '#1a579a', tua: '#103f73', tepi: 'ombak' },
  panda: { langit: ['#cdf0ba', '#f8fbdc'], muda: '#ddf0c0', sedang: '#97c85a', tanah: '#34661f', tua: '#244a14', tepi: 'rumput' },
  unta: { langit: ['#ffcfa6', '#fff1cf'], muda: '#fbdcb9', sedang: '#dd9650', tanah: '#8d3f1a', tua: '#682c10', tepi: 'bukit' },
  gajah: { langit: ['#b6ecdc', '#f2fbe0'], muda: '#c3ecdf', sedang: '#4fb598', tanah: '#0f5c4d', tua: '#084338', tepi: 'rumput' },
  singa: { langit: ['#ffe08a', '#fff8d6'], muda: '#fff0b3', sedang: '#dfb42c', tanah: '#665a0c', tua: '#4a4106', tepi: 'bukit' },
  pinguin: { langit: ['#cbe4fb', '#f4fbff'], muda: '#dbeaf6', sedang: '#8db1cd', tanah: '#3a5673', tua: '#283e55', tepi: 'ombak' },
  koala: { langit: ['#f3c9ea', '#fff0e2'], muda: '#f3d6ef', sedang: '#c583bf', tanah: '#74366f', tua: '#562452', tepi: 'bukit' },
  rusa: { langit: ['#ffdcb0', '#fdf3dc'], muda: '#f0dcc6', sedang: '#b98a62', tanah: '#5e4030', tua: '#452d20', tepi: 'rumput' },
}

/** Seberapa terang motif di panel. Dipakai juga oleh tes keterbacaan. */
export const TERANG_MOTIF = 0.1

/** Warna dunia sebagai variabel CSS, dipasang di layar yang memakainya. */
export function warnaDunia(siapa: NamaHewan) {
  const d = DUNIA[siapa]
  return { '--atas': d.langit[0], '--bawah': d.langit[1], '--muda': d.muda, '--sedang': d.sedang, '--tanah': d.tanah, '--tua': d.tua } as CSSProperties
}
