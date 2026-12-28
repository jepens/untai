import { balok, berdua, bintik, bulat, cincin, cungkup, geser, kapsul, keliling, kerucutPotong, lebur, pipa, putar, silinder, wajah, type Isi, type Tiga } from './bentuk'
import { JALAN, KOLAM, MASJID, POHON } from './letak'

const T = Math.PI / 2
const cemara: Isi = [silinder('#8a5f35', [0, 0.3, 0], [0.16, 0.6, 0.16]), ...([[0.95, 1.1, 1.3], [0.76, 1.75, 1.2], [0.52, 2.35, 1.1]] as const).map(([r, y, t], i) => cungkup(['#2f8f66', '#38a173', '#46b482'][i], [0, y, 0], [r, t, r]))]
const pohon = (daun: string): Isi => [kerucutPotong('#9a6a40', [0, 0.6, 0], 0.17, 0.26, 1.3), bulat(daun, [0, 2.1, 0], [1, 0.95, 1]), bulat(daun, [-0.62, 1.7, 0.15], 0.62), bulat(daun, [0.64, 1.75, 0.05], 0.64), bulat(daun, [0.05, 1.7, 0.5], 0.62)]
const jamur: Isi = [kerucutPotong('#fff3dc', [0, 0.16, 0], 0.1, 0.13, 0.34, undefined, 8), bulat('#e2474f', [0, 0.33, 0], [0.3, 0.22, 0.3]), ([[0.12, 0.5, 0.12], [-0.14, 0.47, 0.13], [0, 0.44, 0.24]] as Tiga[]).map((p) => bintik('#fff', p, [0.055, 0.04, 0.055]))]
const pagar = (n: number): Isi => [[0.5, 0.25].map((y) => balok('#fff', [0, y, 0], [n * 0.44, 0.09, 0.05])), Array.from({ length: n }, (_, i) => balok('#fff', [(i - (n - 1) / 2) * 0.44, 0.38, 0.03], [0.2, 0.76, 0.06]))]
const bambu: Isi = [pipa('#6fae3e', [[-0.4, 0, 0], [-0.35, 1.2, 0], [-0.2, 2.3, -0.1]], 0.1, 5), pipa('#7fbf4a', [[0, 0, 0.4], [0.05, 1, 0.4], [0.3, 1.9, 0.4]], 0.09, 5), pipa('#6fae3e', [[0.1, 0, -0.4], [0.2, 1.5, -0.5], [0.5, 2.7, -0.6]], 0.09, 5), ([[-0.2, 2.3, -0.1], [0.3, 1.9, 0.4], [0.5, 2.7, -0.6], [-0.3, 1.5, 0]] as Tiga[]).map((p) => berdua((i) => bintik('#97c85a', [p[0] + i * 0.27, p[1], p[2] + 0.1], [0.34, 0.05, 0.12], [0, 0.3, -i * 0.36])))]

const masjid: Isi = [
  balok('#fffaf0', [0, 0.95, 0], [2.7, 1.9, 2.1]), balok('#e9dcc3', [0, 1.93, 0], [2.9, 0.12, 2.3]), balok('#e9dcc3', [0, 0.08, 0], [3, 0.16, 2.4]),
  silinder('#e9dcc3', [0, 2.12, 0], [1.06, 0.34, 1.06]), bulat('#2f9e78', [0, 2.29, 0], [0.98, 0.95, 0.98]), cungkup('#2f9e78', [0, 3.26, 0], [0.24, 0.42, 0.24]), silinder('#f7b718', [0, 3.55, 0], [0.035, 0.36, 0.035]), cincin('#f7b718', [0, 3.86, 0], 0.13, 0.036, [0, 0, 2.3], 4.7),
  berdua((i) => [kerucutPotong('#fffaf0', [i * 1.75, 1.6, 0.55], 0.24, 0.3, 3.2), silinder('#e9dcc3', [i * 1.75, 2.75, 0.55], [0.36, 0.1, 0.36]), cungkup('#2f9e78', [i * 1.75, 3.5, 0.55], [0.32, 0.66, 0.32]), bintik('#f7b718', [i * 1.75, 3.88, 0.55], 0.07)]),
  balok('#8a5f35', [0, 0.55, 1.06], [0.66, 0.9, 0.08]), silinder('#8a5f35', [0, 1, 1.06], [0.33, 0.08, 0.33], [T, 0, 0]),
]
const diMasjid = (isi: Isi) => geser(isi, [MASJID.x, 0, MASJID.z], MASJID.besar, [0, MASJID.hadap, 0])
/** Jendela masjid dipisah dari pulau, karena menyala waktu malam. */
export const jendela = (): Isi => diMasjid(berdua((i) => [balok('#fff', [i * 0.9, 0.95, 1.06], [0.36, 0.5, 0.05]), silinder('#fff', [i * 0.9, 1.2, 1.06], [0.18, 0.05, 0.18], [T, 0, 0])]))

const kolam: Isi = [
  silinder('#f3dfae', [0, 0.03, 0], [KOLAM.a + 0.32, 0.07, KOLAM.b + 0.32]), silinder('#6fcdee', [0, 0.05, 0], [KOLAM.a, 0.07, KOLAM.b]), silinder('#8fdcf5', [-0.1, 0.06, -0.05], [KOLAM.a * 0.78, 0.07, KOLAM.b * 0.74]),
  ([[-1.3, 0.8, 0.3], [1.2, -0.9, 0.26], [0.2, 1.2, 0.22]] as const).map(([x, z, r]) => cincin('#e8faff', [x, 0.1, z], r, 0.022, [-T, 0, 0.4], 2.4, 8)),
  ([[1.75, 0.55, 0.32], [2, 0.05, 0.22], [-0.5, -1.5, 0.26]] as const).map(([x, z, r]) => [silinder('#45a86c', [x, 0.11, z], [r, 0.05, r]), bintik('#f7a8c0', [x + 0.05, 0.2, z], [r * 0.42, 0.11, r * 0.42])]),
  ([[-2.35, 0.95], [-2.15, 1.2], [2.2, 1.2]] as const).map(([x, z]) => [kapsul('#4fae72', [x, 0.45, z], 0.035, 0.8), kapsul('#a56a32', [x, 0.92, z], 0.075, 0.2)]),
]

/** Deretan acak yang selalu sama, supaya pulaunya tidak berubah tiap kali dibuka. */
export function pengacak(benih: number) {
  return () => (benih = (benih * 16807) % 2147483647) / 2147483647
}
/** Bagian pulau yang sudah ada sejak awal. Tidak ada hiasan hadiah di sini: itu harus didapat anak dari berlatih. */
export function pulau(terisi: (x: number, z: number) => boolean): Isi {
  const acak = pengacak(11)
  const bunga = ['#f26d8d', '#fff', '#ffc93c', '#b79cf0'].map((c) => lebur(balok('#4fae72', [0, 0.12, 0], [0.04, 0.24, 0.04]), keliling(5, (a) => bintik(c, [0.09 * Math.cos(a), 0.27, 0.09 * Math.sin(a)], [0.075, 0.035, 0.075])), bintik('#ffb300', [0, 0.3, 0], 0.05)))
  const rumput = lebur([-0.3, 0, 0.3].map((t) => kerucutPotong('#6fbf6b', [t * 0.25, 0.16, 0], 0.005, 0.05, 0.34, [0, 0, -t], 4)))
  const semai: Isi = []
  for (let i = 0, n = 0; n < 54 && i < 700; i++) {
    const [a, r] = [acak() * 2 * Math.PI, Math.sqrt(acak()) * 9.7]
    const [x, z] = [r * Math.sin(a), r * Math.cos(a)]
    if (terisi(x, z)) continue
    n++
    semai.push(geser(n % 5 < 3 ? bunga[n % 4] : rumput, [x, 0, z], 1.15 + (n % 3) * 0.12, [0, a, 0]))
  }
  return [
    putar('#a8733f', [[0.01, -5.6], [1.6, -5.1], [3.2, -4.1], [5.4, -3.2], [7.2, -2], [9, -1.3], [9.7, -0.75]], 28), putar('#8ed081', [[9.3, -1.15], [10.1, -1.05], [10.5, -0.65], [10.45, -0.25], [10.05, -0.02], [9.3, 0.02], [0.01, 0.02]], 56),
    ([[7.5, -1.9, 0.5], [6.1, -2.8, 0.6], [4.1, -3.9, 0.45]] as const).map(([r, y, s], j) => keliling(6, (a) => bintik('#c2905c', [r * Math.cos(a + j), y, r * Math.sin(a + j)], [s, s * 0.7, s], [a, j, 0]))),
    bulat('#9ddb8e', [5.6, -0.75, -8.4], [2.6, 1.5, 1.5]), bulat('#b4e59a', [-0.4, -0.75, -9.3], [3.2, 1.45, 1.1]), bulat('#9ddb8e', [-7.8, -0.75, -6], [2, 1.4, 1.7]),
    diMasjid(masjid), geser(kolam, [KOLAM.x, 0, KOLAM.z]), JALAN.map(([x, z], i) => silinder('#f6e3b8', [x, 0.03, z], [0.5 - (i % 3) * 0.05, 0.08, 0.38], [0, i, 0])),
    POHON.map(({ x, z, s, jenis }, i) => geser(jenis === 'cemara' ? cemara : jenis === 'bambu' ? bambu : pohon(jenis), [x, 0, z], s, [0, i, 0])),
    ([[-9.55, 0.9, 1.62, 5], [-2, 9.3, 0.2, 4], [2.5, 9.2, -0.25, 4], [5.9, 7.75, -0.65, 4]] as const).map(([x, z, r, n]) => geser(pagar(n), [x, 0, z], 1, [0, r + Math.PI, 0])),
    ([[8.6, 4.6, 1], [8.2, 5.1, 0.7], [-3, -1.9, 0.9], [-8.9, 3.4, 1], [4.3, 8.3, 0.8]] as const).map(([x, z, s]) => geser(jamur, [x, 0, z], s)), semai,
  ]
}

export const matahari = (): Isi => [bulat('#ffc52e'), keliling(12, (a) => kapsul('#ffd968', [1.45 * Math.cos(a), 1.45 * Math.sin(a), -0.1], 0.11, 0.3, [0, 0, a - T])), wajah([0, 0, 0.97], 1.3)]
export const bulan = (): Isi => [bulat('#fff3c4', undefined, 0.95), ([[-0.5, 0.42, 0.7, 0.16], [0.42, 0.55, 0.65, 0.12], [0.55, -0.45, 0.62, 0.15]] as const).map(([x, y, z, r]) => bintik('#ecd795', [x, y, z], [r, r, 0.08])), wajah([0, -0.02, 0.92], 1.3)]
export const awan = (): Isi => [bulat('#fff', [0, 0, 0], [1, 0.8, 0.7]), bulat('#fff', [-0.95, -0.18, 0], [0.72, 0.55, 0.55]), bulat('#fff', [0.98, -0.15, 0], [0.76, 0.58, 0.55]), bulat('#fff', [0.45, 0.3, -0.1], [0.66, 0.6, 0.55]), wajah([0, 0, 0.7], 0.95)]
