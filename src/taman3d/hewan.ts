import { BULU, type Bulu, type Rupa } from '../game/anak'
import type { NamaHewan } from '../tokoh/Hewan'
import { PIPI, TINTA, balok, berdua, bintik, bulat, cincin, cungkup, geser, kapsul, keliling, kerucutPotong, pipa, type Isi, type Tiga } from './bentuk'

/** Mata dipisah dari badan supaya bisa berkedip. y adalah tinggi matanya. */
export type Tokoh = { badan: Isi; mata: Isi; y: number; tangan?: { isi: Isi; p: Tiga } }

type Kepala = { y: number; s: Tiga; z?: number }
const KEPALA: Kepala = { y: 1.2, s: [0.6, 0.54, 0.52] }
/** Titik di permukaan kepala, supaya mata dan pipi menempel pas. */
function muka(k: Kepala, x: number, y: number, luar = 0): Tiga {
  const [a, t, d] = k.s
  return [x, k.y + y, (k.z ?? 0) + d * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - (y / t) ** 2)) + luar]
}
const mata = (k: Kepala, { y = 0.02, jarak = 0.23, r = 0.078, terang = false, luar = 0 } = {}): Isi => berdua((i) => {
  const [x, yy, z] = muka(k, i * jarak, y, luar)
  return [bintik(terang ? '#fff' : TINTA, [x, yy, z], [r, r * 1.12, r * 0.6]), bintik(terang ? TINTA : '#fff', [x - r * 0.25, yy + r * 0.35, z + r * 0.5], r * (terang ? 0.55 : 0.34))]
})
const pipi = (k: Kepala, y = -0.13, jarak = 0.36): Isi => berdua((i) => bintik(PIPI, muka(k, i * jarak, y, -0.012), [0.085, 0.055, 0.04], [0, i * 0.6, 0]))
const senyum = (k: Kepala, y = -0.17, l = 0.075, luar = 0.012) => cincin(TINTA, muka(k, 0, y, luar), l, 0.017, [0, 0, Math.PI], Math.PI, 7)
const kepala = (c: string, k = KEPALA) => bulat(c, [0, k.y, k.z ?? 0], k.s)
const hidung = (c: string, k = KEPALA, y = -0.08, s: Tiga = [0.055, 0.04, 0.04], luar = 0.02) => bintik(c, muka(k, 0, y, luar), s)
const badan = (c: string, perut?: string, kaki = c): Isi => [
  bulat(c, [0, 0.46, 0], [0.4, 0.45, 0.36]), perut ? bulat(perut, [0, 0.44, 0.15], [0.25, 0.31, 0.265]) : [],
  berdua((i) => [bulat(kaki, [i * 0.2, 0.1, 0.16], [0.15, 0.11, 0.2]), bulat(kaki, [i * 0.37, 0.56, 0.12], [0.11, 0.2, 0.12], [-0.5, 0, i * 0.5])]),
]

export const HEWAN: Record<NamaHewan, () => Tokoh> = {
  kucing: () => ({ y: 1.2, mata: mata(KEPALA), badan: [
    badan('#f2963a', '#fff1dc'), kepala('#f2963a'), pipi(KEPALA), senyum(KEPALA, -0.18), bintik('#fff1dc', muka(KEPALA, 0, -0.16, -0.05), [0.19, 0.13, 0.09]), hidung('#e0476d', KEPALA, -0.08, [0.05, 0.036, 0.035], 0.04),
    berdua((i) => [cungkup('#f2963a', [i * 0.36, 1.7, 0], [0.2, 0.36, 0.13], [0, 0, -i * 0.28]), cungkup('#f9b9c6', [i * 0.355, 1.68, 0.05], [0.12, 0.24, 0.1], [0, 0, -i * 0.28])]),
    [-0.13, 0, 0.13].map((x) => kapsul('#c9671a', [x, 1.62, 0.27], 0.028, 0.14, [-0.75, 0, 0])), pipa('#f2963a', [[0, 0.25, -0.3], [0.1, 0.3, -0.62], [0.32, 0.6, -0.72], [0.3, 0.95, -0.66]], 0.075),
  ] }),
  kelinci: () => ({ y: 1.2, mata: mata(KEPALA), badan: [
    badan('#f7f2fc', '#ffffff'), kepala('#f7f2fc'), pipi(KEPALA), senyum(KEPALA), hidung('#e0476d'), bulat('#fff', [0, 0.36, -0.4], 0.15),
    berdua((i) => geser([kapsul('#f7f2fc', [0, 0.42, 0], 0.135, 0.55), kapsul('#f9b9c6', [0, 0.42, 0.075], 0.075, 0.45)], [i * 0.2, 1.55, -0.04], 1, [0, 0, -i * 0.16])),
  ] }),
  ayam: () => { const k: Kepala = { y: 1.16, s: [0.46, 0.44, 0.42] }; return { y: k.y, mata: mata(k, { y: 0.08, jarak: 0.18, r: 0.07 }), badan: [
    kepala('#e2783c', k), bulat('#f7b718', [0, 0.86, 0], [0.47, 0.24, 0.42]), bulat('#e2783c', [0, 0.52, -0.08], [0.46, 0.42, 0.5]), pipi(k, -0.07, 0.29),
    [[0, 1.66, 0.12, 0.13], [0, 1.72, -0.06, 0.16], [0, 1.63, -0.24, 0.13]].map(([x, y, z, r]) => bintik('#d6304f', [x, y, z], [0.07, r, r])),
    cungkup('#ffd257', [0, 1.12, 0.5], [0.11, 0.24, 0.09], [Math.PI / 2, 0, 0]), berdua((i) => bintik('#d6304f', [i * 0.05, 0.94, 0.46], [0.06, 0.11, 0.05])),
    berdua((i) => [bulat('#c45f28', [i * 0.44, 0.56, -0.04], [0.09, 0.24, 0.32], [0.3, 0, i * 0.15]), kapsul('#f7a21b', [i * 0.17, 0.12, 0.02], 0.035, 0.16), bintik('#f7a21b', [i * 0.17, 0.04, 0.1], [0.12, 0.045, 0.17])]),
    [['#2f9e68', -0.2], ['#1f7a4d', 0], ['#3f7fd6', 0.2]].map(([c, x]) => pipa(String(c), [[+x * 0.4, 0.6, -0.45], [+x, 1.0, -0.72], [+x * 1.5, 1.2, -1.0], [+x * 1.7, 1.02, -1.18]], 0.085)),
  ] } },
  domba: () => { const k: Kepala = { y: 1.14, s: [0.4, 0.42, 0.38], z: 0.18 }; return { y: k.y, mata: mata(k, { jarak: 0.17, r: 0.07 }), badan: [
    badan('#fff6e3', undefined, '#d99e78'), kepala('#f0c49c', k), pipi(k, -0.12, 0.25), senyum(k, -0.17, 0.055), hidung('#a8623f', k, -0.08, [0.05, 0.034, 0.03]),
    ([[0, 1.6, 0.06], [-0.26, 1.54, 0.04], [0.26, 1.54, 0.04], [-0.44, 1.32, -0.05], [0.44, 1.32, -0.05], [-0.42, 1.04, -0.08], [0.42, 1.04, -0.08], [0, 1.3, -0.3], [-0.25, 0.75, -0.18], [0.25, 0.75, -0.18], [-0.34, 0.42, 0], [0.34, 0.42, 0], [0, 0.45, -0.3], [-0.18, 0.5, 0.24], [0.18, 0.5, 0.24], [0, 0.34, 0.28], [0, 0.66, 0.2]] as Tiga[]).map((p) => bintik('#fff6e3', p, 0.235)),
    berdua((i) => bulat('#d99e78', [i * 0.56, 1.2, 0.12], [0.17, 0.08, 0.09], [0, 0, i * -0.35])),
  ] } },
  kurakura: () => { const k: Kepala = { y: 1.18, s: [0.48, 0.44, 0.44], z: 0.12 }; return { y: k.y, mata: mata(k, { y: 0.06, jarak: 0.19 }), badan: [
    badan('#a6d886', '#f1f3b8'), kepala('#a6d886', k), pipi(k, -0.1, 0.3), senyum(k, -0.12, 0.09),
    bulat('#2f8f5b', [0, 0.62, -0.26], [0.62, 0.66, 0.42]), cincin('#f1f3b8', [0, 0.6, -0.12], 0.6, 0.06, [0.12, 0, 0]),
    ([[0, 0.72, -0.62], [0.3, 0.92, -0.48], [-0.3, 0.92, -0.48], [0.34, 0.44, -0.5], [-0.34, 0.44, -0.5], [0, 0.3, -0.54]] as Tiga[]).map((p) => bintik('#1c6a41', p, [0.15, 0.15, 0.09])),
  ] } },
  jerapah: () => { const k: Kepala = { y: 2.1, s: [0.42, 0.4, 0.4], z: 0.08 }; return { y: k.y, mata: mata(k, { y: 0.09, jarak: 0.21, r: 0.07 }), badan: [
    badan('#f9cb4e', '#fdeab8', '#f9cb4e'), kerucutPotong('#f9cb4e', [0, 1.25, 0], 0.19, 0.28, 1.2), kepala('#f9cb4e', k),
    bulat('#fdeab8', [0, 1.98, 0.38], [0.27, 0.2, 0.22]), berdua((i) => bintik('#b8692a', [i * 0.08, 2.05, 0.58], 0.024)), cincin(TINTA, [0, 1.97, 0.595], 0.07, 0.016, [0, 0, Math.PI], Math.PI, 7),
    berdua((i) => [bintik(PIPI, [i * 0.33, 2.03, 0.3], [0.07, 0.05, 0.05]), kapsul('#d99a2b', [i * 0.14, 2.56, 0.02], 0.035, 0.18), bintik('#7c4420', [i * 0.14, 2.72, 0.02], 0.075), bulat('#f9cb4e', [i * 0.46, 2.28, 0], [0.18, 0.09, 0.07], [0, 0, i * 0.35])]),
    ([[0.16, 1.1, 0.2], [-0.14, 1.4, 0.19], [0.13, 1.66, 0.17], [-0.2, 1.05, -0.14], [0.17, 1.4, -0.14], [-0.33, 0.62, 0.18], [0.35, 0.36, 0.1], [-0.3, 0.4, -0.18], [0.2, 0.62, -0.3], [0.2, 2.38, 0.22]] as Tiga[]).map((p) => bintik('#b8692a', p, [0.095, 0.1, 0.095])),
    pipa('#f9cb4e', [[0, 0.4, -0.33], [0, 0.42, -0.55], [0.06, 0.2, -0.66]], 0.035), bintik('#7c4420', [0.06, 0.16, -0.67], 0.075),
  ] } },
  hantu: () => { const k: Kepala = { y: 1.0, s: [0.62, 0.86, 0.54] }; return { y: 1.24, mata: berdua((i) => [bintik(TINTA, [i * 0.23, 1.24, 0.61], [0.115, 0.125, 0.06]), bintik('#fff', [i * 0.23 - 0.035, 1.29, 0.66], 0.038)]), badan: [
    bulat('#8d6cc8', [0, 0.92, 0], k.s), bulat('#f1e8fd', [0, 0.62, 0.2], [0.42, 0.46, 0.38]), berdua((i) => [
      bulat('#f1e8fd', [i * 0.24, 1.24, 0.4], [0.27, 0.27, 0.16]), cungkup('#7857b3', [i * 0.4, 1.76, 0.02], [0.17, 0.42, 0.12], [0, 0, -i * 0.42]),
      bulat('#7857b3', [i * 0.6, 0.8, -0.02], [0.13, 0.44, 0.28], [0, 0, i * 0.16]), bintik('#f7b718', [i * 0.18, 0.08, 0.3], [0.13, 0.07, 0.15]),
    ]), cungkup('#f7b718', [0, 1.08, 0.6], [0.09, 0.2, 0.08], [Math.PI * 0.86, 0, 0]),
    ([[-0.14, 0.62], [0.14, 0.62], [0, 0.46], [-0.18, 0.36], [0.18, 0.36]] as const).map(([x, y]) => cincin('#cdb7f0', [x, y, 0.555], 0.055, 0.018, [0, 0, Math.PI], Math.PI, 6)),
  ] } },
  bebek: () => { const k: Kepala = { y: 0.98, s: [0.42, 0.4, 0.4], z: 0.16 }; return { y: k.y, mata: mata(k, { jarak: 0.17, y: 0.07, r: 0.065 }), badan: [
    kepala('#ffdc55', k), bulat('#ffdc55', [0, 0.32, -0.12], [0.52, 0.4, 0.68]), cungkup('#f4bf1d', [0, 0.62, -0.76], [0.16, 0.42, 0.1], [-0.9, 0, 0]), pipi(k, -0.05, 0.27),
    berdua((i) => bulat('#f4bf1d', [i * 0.5, 0.42, -0.14], [0.1, 0.23, 0.38], [0.2, 0, i * 0.2])), bulat('#f28a2a', [0, 0.92, 0.56], [0.2, 0.055, 0.2]), bulat('#e5761b', [0, 0.87, 0.53], [0.16, 0.045, 0.15]),
    pipa('#f4bf1d', [[0, 1.34, 0.1], [0.03, 1.5, 0.06], [0.13, 1.54, 0.06]], 0.035, 5),
  ] } },
  panda: () => ({ y: 1.2, mata: mata(KEPALA, { terang: true, r: 0.072 }), badan: [
    badan('#ffffff', undefined, '#343a57'), kepala('#fff'), pipi(KEPALA, -0.17), senyum(KEPALA, -0.2, 0.06), hidung('#343a57', KEPALA, -0.1, [0.07, 0.05, 0.045]), bulat('#343a57', [0, 0.68, 0], [0.37, 0.2, 0.335]),
    berdua((i) => [bulat('#343a57', [i * 0.42, 1.64, -0.02], [0.18, 0.18, 0.11]), bintik('#343a57', muka(KEPALA, i * 0.23, 0.01, -0.035), [0.135, 0.165, 0.07], [0, i * 0.35, i * 0.45])]),
  ] }),
  unta: () => { const k: Kepala = { y: 1.62, s: [0.44, 0.44, 0.42], z: 0.22 }; return { y: k.y, mata: mata(k, { y: 0.1, jarak: 0.2, r: 0.07 }), badan: [
    bulat('#dba85f', [0, 0.66, -0.12], [0.46, 0.42, 0.62]), bulat('#c98d47', [0, 1.06, -0.24], [0.33, 0.4, 0.36]), bulat('#d6304f', [0, 1.0, -0.24], [0.42, 0.3, 0.42]), cincin('#f7b718', [0, 0.86, -0.24], 0.42, 0.035, [Math.PI / 2, 0, 0]),
    berdua((i) => [-0.42, 0.24].map((z) => [kerucutPotong('#dba85f', [i * 0.24, 0.24, z], 0.12, 0.1, 0.5, undefined, 9), bintik('#8f5a28', [i * 0.24, 0.06, z + 0.03], [0.13, 0.07, 0.15])])),
    kerucutPotong('#dba85f', [0, 1.14, 0.28], 0.2, 0.27, 0.8, [-0.12, 0, 0]), kepala('#e9bd7a', k), bulat('#fae6c4', [0, 1.5, 0.6], [0.29, 0.2, 0.22]),
    berdua((i) => [bintik('#8f5a28', [i * 0.09, 1.57, 0.8], 0.026), bintik(PIPI, [i * 0.32, 1.54, 0.5], [0.07, 0.05, 0.05]), bulat('#dba85f', [i * 0.44, 1.9, 0.12], [0.15, 0.09, 0.07], [0, 0, i * 0.6])]),
    cincin(TINTA, [0, 1.5, 0.815], 0.075, 0.017, [0, 0, Math.PI], Math.PI, 7), ([[0, 2.06, 0.2], [-0.13, 2.02, 0.24], [0.13, 2.02, 0.24]] as Tiga[]).map((p) => bintik('#8f5a28', p, 0.13)),
    pipa('#dba85f', [[0, 0.8, -0.7], [0, 0.72, -0.9], [0.04, 0.5, -0.94]], 0.035), bintik('#8f5a28', [0.04, 0.46, -0.94], 0.075),
  ] } },
  gajah: () => { const k: Kepala = { y: 1.24, s: [0.58, 0.54, 0.5] }; return { y: k.y, mata: mata(k, { jarak: 0.27 }), badan: [
    badan('#a4bce4', '#c3d3ef'), kepala('#a4bce4', k), pipi(k, -0.14, 0.38),
    berdua((i) => [bulat('#8ba6d6', [i * 0.75, 1.3, -0.12], [0.44, 0.48, 0.09], [0, -i * 0.35, 0]), bulat('#f6bccb', [i * 0.75, 1.28, -0.06], [0.31, 0.35, 0.07], [0, -i * 0.35, 0]), cungkup('#fff', [i * 0.17, 0.93, 0.5], [0.05, 0.22, 0.05], [1.9, 0, 0])]),
    pipa('#8ba6d6', [[0, 1.16, 0.44], [0, 0.98, 0.66], [0.02, 0.78, 0.78], [0.1, 0.72, 0.98], [0.16, 0.9, 1.06]], 0.115), bintik('#8ba6d6', [0.16, 0.92, 1.06], 0.122), cincin('#7189bd', [0, 1.8, -0.02], 0.09, 0.02, [0, 0, 0.4], Math.PI, 6),
  ] } },
  singa: () => ({ y: 1.2, mata: mata(KEPALA), badan: [
    badan('#f9c65a', '#fff1dc'), kepala('#f9c65a'), pipi(KEPALA), senyum(KEPALA, -0.19), bintik('#fff1dc', muka(KEPALA, 0, -0.17, -0.04), [0.2, 0.13, 0.09]), hidung('#8a3d1c', KEPALA, -0.08, [0.065, 0.045, 0.04], 0.05), bulat('#d2701f', [0, 1.2, -0.2], [0.72, 0.68, 0.36]),
    keliling(13, (a, i) => bintik(i % 2 ? '#b9561a' : '#cf6a1e', [0.7 * Math.sin(a), 1.2 + 0.66 * Math.cos(a), -0.08], 0.21)),
    berdua((i) => [bulat('#f9c65a', [i * 0.42, 1.66, 0.08], [0.15, 0.15, 0.09]), bintik('#f3a08a', [i * 0.42, 1.65, 0.15], [0.08, 0.08, 0.04])]), pipa('#f9c65a', [[0, 0.25, -0.3], [-0.2, 0.3, -0.62], [-0.45, 0.62, -0.66]], 0.05), bintik('#b9561a', [-0.47, 0.7, -0.67], 0.13),
  ] }),
  pinguin: () => { const k: Kepala = { y: 1.24, s: [0.52, 0.5, 0.46] }; return { y: k.y, mata: mata(k, { y: 0.06, jarak: 0.19, luar: 0.035 }), badan: [
    bulat('#2c4166', [0, 0.62, 0], [0.5, 0.6, 0.44]), bulat('#fff', [0, 0.56, 0.12], [0.38, 0.48, 0.36]), kepala('#2c4166', k), berdua((i) => bulat('#fff', [i * 0.18, 1.26, 0.18], [0.24, 0.27, 0.3])), bulat('#fff', [0, 1.12, 0.18], [0.36, 0.24, 0.31]),
    bintik('#f7a21b', [0, 1.17, 0.52], [0.13, 0.06, 0.13]), berdua((i) => [bintik(PIPI, [i * 0.33, 1.1, 0.4], [0.08, 0.05, 0.04]), bulat('#2c4166', [i * 0.52, 0.66, 0], [0.09, 0.34, 0.18], [0, 0, i * 0.4]), bintik('#f7a21b', [i * 0.19, 0.06, 0.18], [0.17, 0.06, 0.22])]),
    cincin('#d6304f', [0, 0.92, 0.01], 0.4, 0.095, [Math.PI / 2, 0, 0]), kapsul('#d6304f', [0.2, 0.7, 0.42], 0.08, 0.24, [-0.15, 0, 0.12]), [0, 0.13, -0.13].map((x) => kapsul('#2c4166', [x, 1.78, -0.02], 0.03, 0.12, [0, 0, -x * 3])),
  ] } },
  koala: () => ({ y: 1.2, mata: mata(KEPALA, { y: 0.07, jarak: 0.27, r: 0.072 }), badan: [
    badan('#bcb8cb', '#e3e0ea'), kepala('#bcb8cb'), pipi(KEPALA, -0.14, 0.38), bulat('#343a57', [0, 1.17, 0.5], [0.12, 0.18, 0.1]), bintik('#fff', [-0.035, 1.26, 0.585], [0.03, 0.045, 0.02]), senyum(KEPALA, -0.27, 0.06, 0.02),
    berdua((i) => [bulat('#a7a3b8', [i * 0.62, 1.5, -0.04], [0.31, 0.3, 0.13]), bulat('#f8d3de', [i * 0.61, 1.48, 0.05], [0.19, 0.18, 0.09])]), [-0.12, 0, 0.12].map((x) => bintik('#d8d5e2', [x, 1.73, 0.1], [0.08, 0.13, 0.08])),
  ] }),
  rusa: () => { const k: Kepala = { y: 1.24, s: [0.5, 0.5, 0.46] }; return { y: k.y, mata: mata(k, { y: 0.07, jarak: 0.24, r: 0.072 }), badan: [
    badan('#d9955c', '#fbe6cc', '#7a4a28'), kepala('#d9955c', k), bulat('#fbe6cc', [0, 1.1, 0.32], [0.27, 0.23, 0.22]), bintik('#4a2a1c', [0, 1.18, 0.54], [0.08, 0.06, 0.05]), cincin(TINTA, [0, 1.07, 0.54], 0.06, 0.016, [0, 0, Math.PI], Math.PI, 7), pipi(k, -0.08, 0.36),
    berdua((i) => [
      bulat('#c07c45', [i * 0.54, 1.52, -0.04], [0.22, 0.1, 0.08], [0, 0, i * 0.3]), bintik('#f6c3b4', [i * 0.55, 1.52, 0.02], [0.14, 0.055, 0.04], [0, 0, i * 0.3]),
      pipa('#8a5a30', [[i * 0.18, 1.66, 0], [i * 0.32, 1.92, -0.04], [i * 0.36, 2.26, 0]], 0.04, 6), pipa('#8a5a30', [[i * 0.33, 1.98, -0.03], [i * 0.5, 2.06, 0], [i * 0.58, 2.22, 0.02]], 0.034, 4),
    ]), ([[0.1, 1.64, 0.3], [-0.1, 1.64, 0.3], [0, 1.69, 0.18], [0.26, 0.62, -0.24], [-0.26, 0.62, -0.24], [0.1, 0.76, -0.27], [-0.12, 0.42, -0.33]] as Tiga[]).map((p) => bintik('#fff3df', p, 0.042)), bintik('#fff3df', [0, 0.46, -0.38], [0.1, 0.13, 0.1]),
  ] } },
}

const KULIT = '#eab389'
/** Anak pemilik taman, dengan tokoh dan warna yang dipilihnya sendiri. */
export function tokohAnak(rupa: Rupa, bulu: Bulu): Tokoh {
  const { kepala: utama, badan: baju } = BULU[bulu]
  const lengan = (warna: string): Pick<Tokoh, 'tangan'> => ({ tangan: { p: [0.36, 0.93, 0.04], isi: [kapsul(warna, [0.16, 0.18, 0.04], 0.105, 0.32, [0, 0, -0.7]), bintik(KULIT, [0.33, 0.39, 0.06], 0.12)] } })
  const diam = (warna: string): Isi => [kapsul(warna, [-0.46, 0.76, 0.08], 0.105, 0.32, [0, 0, -0.5]), bintik(KULIT, [-0.59, 0.55, 0.1], 0.12), berdua((i) => bintik('#6b4a2b', [i * 0.18, 0.07, 0.16], [0.14, 0.09, 0.2]))]
  if (rupa === 'putri') {
    const k: Kepala = { y: 1.42, s: [0.37, 0.4, 0.3], z: 0.2 }
    return { ...lengan(baju), y: k.y, mata: mata(k, { jarak: 0.15, r: 0.056 }), badan: [
      bulat(utama, [0, 1.45, 0], [0.55, 0.58, 0.47]), kepala(KULIT, k), pipi(k, -0.12, 0.22), senyum(k, -0.13, 0.075), bulat(utama, [0, 1.0, 0.02], [0.5, 0.26, 0.42]), kerucutPotong(baju, [0, 0.52, 0], 0.3, 0.52, 0.86), cincin(utama, [0, 0.15, 0], 0.5, 0.035, [Math.PI / 2, 0, 0]), diam(baju),
    ] }
  }
  const k: Kepala = { y: 1.4, s: [0.5, 0.48, 0.45] }
  return { ...lengan(baju), y: k.y, mata: mata(k, { jarak: 0.19, r: 0.066 }), badan: [
    bulat('#33253a', [0, 1.45, -0.07], [0.52, 0.47, 0.46]), kepala(KULIT, k), pipi(k, -0.13, 0.29), senyum(k, -0.16, 0.085), berdua((i) => bintik(KULIT, [i * 0.5, 1.38, 0], [0.08, 0.11, 0.08])),
    kerucutPotong(utama, [0, 1.79, -0.03], 0.36, 0.47, 0.34), bulat(utama, [0, 1.96, -0.03], [0.36, 0.09, 0.36]), cincin(TINTA, [0, 1.66, -0.03], 0.465, 0.022, [Math.PI / 2, 0, 0]),
    kerucutPotong(baju, [0, 0.68, 0], 0.28, 0.43, 0.72), kerucutPotong('#31458f', [0, 0.24, 0], 0.4, 0.42, 0.3), balok('#cfe3f7', [0, 0.26, 0.41], [0.5, 0.03, 0.02]), balok(TINTA, [0, 0.86, 0.33], [0.03, 0.3, 0.03], [-0.2, 0, 0]), diam(baju),
  ] }
}

/** Manyar terbang mengitari taman. Sayapnya satu sisi, sisi lainnya dicerminkan. */
export const manyar = () => ({
  badan: [
    bulat('#f3cf6b', [0, 0, 0], [0.26, 0.24, 0.36]), bulat('#f7b718', [0, 0.2, 0.26], 0.22), bulat('#5a3a22', [0, 0.17, 0.33], [0.19, 0.13, 0.16]), cungkup('#f28a2a', [0, 0.15, 0.55], [0.07, 0.2, 0.07], [Math.PI / 2, 0, 0]),
    berdua((i) => [bintik('#fff', [i * 0.12, 0.23, 0.42], 0.06), bintik(TINTA, [i * 0.125, 0.235, 0.465], 0.034)]), balok('#8a5f35', [0, 0.05, -0.46], [0.16, 0.05, 0.34], [0.35, 0, 0]),
  ] as Isi,
  sayap: bulat('#8a5f35', [0.27, 0, -0.04], [0.29, 0.045, 0.19]) as Isi,
})
