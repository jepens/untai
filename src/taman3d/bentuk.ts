import {
  BoxGeometry, CapsuleGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, Euler, Float32BufferAttribute, LatheGeometry, Matrix4, Quaternion,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/**
 * Semua benda di taman 3D dirakit dari bentuk dasar berwarna, lalu dilebur menjadi satu supaya HP cukup menggambarnya sekali.
 * Satu satuan kira-kira setengah tinggi seekor teman. Semuanya berdiri di y = 0 dan menghadap ke +z.
 */
export type Tiga = [x: number, y: number, z: number]
export type Isi = BufferGeometry | Isi[]
type Ukuran = number | Tiga

const bola = new SphereGeometry(1, 22, 16)
const bolaSedang = new SphereGeometry(1, 13, 9)
const bolaKecil = new SphereGeometry(1, 7, 5)
const tabung = new CylinderGeometry(1, 1, 1, 12)
const kerucut = new ConeGeometry(1, 1, 12)
const kotak = new BoxGeometry(1, 1, 1)

const vektor = (a: Ukuran) => (typeof a === 'number' ? new Vector3(a, a, a) : new Vector3(...a))
const matriks = (p: Tiga, s: Ukuran, r: Tiga) => new Matrix4().compose(vektor(p), new Quaternion().setFromEuler(new Euler(...r)), vektor(s))
const NOL: Tiga = [0, 0, 0]

function warnai(asal: BufferGeometry, warna: string, p: Tiga = NOL, s: Ukuran = 1, r: Tiga = NOL) {
  const g = asal.clone()
  g.deleteAttribute('uv')
  g.applyMatrix4(matriks(p, s, r))
  const w = new Color(warna)
  const n = g.getAttribute('position').count
  const isi = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) w.toArray(isi, i * 3)
  g.setAttribute('color', new Float32BufferAttribute(isi, 3))
  return g
}

/** Bola besar dibuat halus, bola kecil cukup kasar: dari jauh tidak terlihat bedanya. */
export const bulat = (c: string, p?: Tiga, s: Ukuran = 1, r?: Tiga) => warnai((typeof s === 'number' ? s : Math.max(...s)) > 0.42 ? bola : bolaSedang, c, p, s, r)
export const bintik = (c: string, p?: Tiga, s?: Ukuran, r?: Tiga) => warnai(bolaKecil, c, p, s, r)
export const silinder = (c: string, p?: Tiga, s?: Ukuran, r?: Tiga) => warnai(tabung, c, p, s, r)
export const cungkup = (c: string, p?: Tiga, s?: Ukuran, r?: Tiga) => warnai(kerucut, c, p, s, r)
export const balok = (c: string, p?: Tiga, s?: Ukuran, r?: Tiga) => warnai(kotak, c, p, s, r)
export const kapsul = (c: string, p: Tiga, jari: number, panjang: number, r?: Tiga) => warnai(new CapsuleGeometry(jari, panjang, 2, 8), c, p, 1, r)
export const kerucutPotong = (c: string, p: Tiga, atas: number, bawah: number, tinggi: number, r?: Tiga, sisi = 14) => warnai(new CylinderGeometry(atas, bawah, tinggi, sisi), c, p, 1, r)
export const cincin = (c: string, p: Tiga, jari: number, tebal: number, r?: Tiga, busur = Math.PI * 2, ruas = 16) => warnai(new TorusGeometry(jari, tebal, 5, ruas, busur), c, p, 1, r)
export const pipa = (c: string, titik: Tiga[], tebal: number, ruas = 8) => warnai(new TubeGeometry(new CatmullRomCurve3(titik.map((t) => new Vector3(...t))), ruas, tebal, 6), c)
export const putar = (c: string, titik: [number, number][], ruas = 40) => warnai(new LatheGeometry(titik.map((t) => new Vector2(...t)), ruas), c)
/** Setengah lingkaran tebal yang lengkungnya di bawah, seperti potongan semangka. */
export const belahan = (c: string, jari: number, tebal: number, p?: Tiga) => warnai(new CylinderGeometry(jari, jari, tebal, 14, 1, false, -Math.PI / 2, Math.PI), c, p, 1, [Math.PI / 2, 0, 0])
/** Kubah bergaris-garis dari beberapa warna. */
export const kubah = (warna: string[], n: number, p: Tiga, s: Ukuran, sampai = Math.PI / 2): Isi =>
  Array.from({ length: n }, (_, i) => warnai(new SphereGeometry(1, 3, 7, (i * 2 * Math.PI) / n, (2 * Math.PI) / n, 0, sampai), warna[i % warna.length], p, s))

const rata = (isi: Isi): BufferGeometry[] => (Array.isArray(isi) ? isi.flatMap(rata) : [isi])
/** Salinan yang dipindahkan. Yang sering diulang, seperti bunga, dilebur dulu supaya menyalinnya cepat. */
export function geser(isi: Isi, p: Tiga = NOL, s: Ukuran = 1, r: Tiga = NOL): BufferGeometry[] {
  const m = matriks(p, s, r)
  return rata(isi).map((g) => g.clone().applyMatrix4(m))
}
export const lebur = (...isi: Isi[]) => mergeGeometries(rata(isi))
export const berdua = (f: (sisi: 1 | -1) => Isi): Isi => [f(-1), f(1)]
export const keliling = (n: number, f: (sudut: number, i: number) => Isi): Isi => Array.from({ length: n }, (_, i) => f((i * 2 * Math.PI) / n, i))
/** Semua seginya tampak dari luar, jadi satu bahan cukup untuk seluruh taman. */
export const segitiga = (g: BufferGeometry) => (g.index?.count ?? g.getAttribute('position').count) / 3

export const TINTA = '#1b2a63'
export const PIPI = '#f58aa4'
/** Wajah kecil untuk benda, sama seperti di gambar 2D. z adalah jarak permukaannya dari tengah. */
export const wajah = (p: Tiga, s = 1, r?: Tiga): Isi => geser([
  berdua((i) => [bintik(TINTA, [i * 0.22, 0.05, 0], [0.075, 0.09, 0.05]), bintik('#fff', [i * 0.22 - 0.02, 0.085, 0.045], 0.026), bintik(PIPI, [i * 0.37, -0.09, -0.015], [0.08, 0.05, 0.035])]),
  cincin(TINTA, [0, -0.05, 0.01], 0.085, 0.019, [0, 0, Math.PI], Math.PI, 7),
], p, s, r)
