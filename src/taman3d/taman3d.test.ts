import { Mesh, MeshBasicMaterial, PerspectiveCamera, Raycaster, Scene, Vector3, type BufferGeometry } from 'three'
import { describe, expect, test } from 'vitest'
import { SEMUA_HIASAN } from '../game/taman'
import type { NamaHewan } from '../tokoh/Hewan'
import { geser, lebur, segitiga } from './bentuk'
import { HEWAN, tokohAnak } from './hewan'
import { HIASAN_3D } from './hiasan'
import { SUDUT, arah, dekati, posisi, seluruhPulau } from './kamera'
import { JALAN, KOLAM, LETAK_ANAK, LETAK_HIASAN, LETAK_TEMAN, MASJID, POHON, type Letak } from './letak'
import { pulau } from './pulau'

type Benda = { nama: string; g: BufferGeometry; letak: Letak }
const hiasan: Benda[] = SEMUA_HIASAN.map((nama) => ({ nama, g: lebur(HIASAN_3D[nama]().badan), letak: LETAK_HIASAN[nama] }))
const teman: Benda[] = (Object.keys(HEWAN) as NamaHewan[]).map((nama) => { const { badan, mata } = HEWAN[nama](); return { nama, g: lebur(badan, mata), letak: LETAK_TEMAN[nama] } })
const { badan, mata } = tokohAnak('putra', 'laut')
const semua = [...hiasan, ...teman, { nama: 'anak', g: lebur(badan, mata), letak: LETAK_ANAK }]
// Dibiarkan terpisah-pisah, supaya sinar di uji kamera cepat melewati bagian yang jauh.
const tanah = geser(pulau(() => false))
const kotak = (g: BufferGeometry) => { g.computeBoundingBox(); return g.boundingBox! }
const DI_AIR = ['perahu', 'ikan', 'bebek']

test('semua hiasan dan teman punya bentuk dan letak', () => {
  expect(hiasan).toHaveLength(24)
  for (const { nama, letak } of semua) expect(letak, nama).toBeDefined()
})

test('yang tidak terbang berdiri tepat di tanah', () => {
  for (const { nama, g, letak } of semua) if (!letak.y) expect(Math.abs(kotak(g).min.y), nama).toBeLessThan(0.1)
})

test('tidak ada yang bertumpukan walaupun tamannya penuh', () => {
  const di = semua.filter((b) => !b.letak.y && !DI_AIR.includes(b.nama)).map(({ nama, g, letak: { x, z, besar = 1 } }) => {
    const { min, max } = kotak(g)
    return { nama, x, z, r: Math.min(1.15, Math.max(-min.x, max.x, -min.z, max.z)) * besar * 0.9 }
  })
  const tetap = [{ nama: 'masjid', x: MASJID.x, z: MASJID.z, r: 2.3 }, ...JALAN.map(([x, z]) => ({ nama: 'jalan', x, z, r: 0.33 })), ...POHON.map(({ x, z, s }) => ({ nama: 'pohon', x, z, r: 0.7 * s }))]
  di.forEach((a, i) => {
    for (const b of [...di.slice(i + 1), ...tetap]) expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.nama} dan ${b.nama}`).toBeGreaterThan(a.r + b.r)
    expect(Math.hypot((a.x - KOLAM.x) / (KOLAM.a + a.r), (a.z - KOLAM.z) / (KOLAM.b + a.r)), `${a.nama} masuk kolam`).toBeGreaterThan(1)
    expect(Math.hypot(a.x, a.z) + a.r, `${a.nama} keluar pulau`).toBeLessThan(9.9)
  })
})

test('cukup ringan untuk HP murah', () => {
  for (const { nama, g } of semua) expect(segitiga(g), nama).toBeLessThan(6500)
  expect([...tanah, ...semua.map((b) => b.g)].reduce((n, g) => n + segitiga(g), 0)).toBeLessThan(180_000)
})

describe.each([['HP', 0.72], ['HP kecil', 0.95], ['tablet', 0.9], ['laptop', 2.2]])('kamera di %s', (_, rasio) => {
  const kamera = new PerspectiveCamera(SUDUT, rasio, 1, 200)
  const lihat = (p: Parameters<typeof posisi>[0]) => { kamera.position.set(...posisi(p)); kamera.lookAt(...p.pusat); kamera.updateMatrixWorld() }
  const pasang = ({ g, letak }: Benda) => {
    const m = new Mesh(g, new MeshBasicMaterial())
    m.position.set(letak.x, letak.y ?? 0, letak.z)
    m.rotation.y = letak.hadap ?? arah(letak.x, letak.z)
    m.scale.setScalar(letak.besar ?? 1)
    m.updateMatrixWorld()
    return m
  }

  test('seluruh pulau terlihat dari samping ke samping', () => {
    lihat(seluruhPulau(rasio))
    for (const x of [-10, 10]) expect(Math.abs(new Vector3(x, 0, 0).project(kamera).x)).toBeLessThan(1)
  })

  test('hiasan baru utuh di layar dan tidak tertutup yang lain, walaupun tamannya penuh', () => {
    const dunia = new Scene()
    dunia.add(...tanah.map((g) => new Mesh(g, new MeshBasicMaterial())))
    const jala = new Map(semua.map((b) => { const m = pasang(b); dunia.add(m); return [b.nama, m] }))
    const sinar = new Raycaster()
    for (const { nama, g, letak } of hiasan) {
      lihat(dekati(letak, rasio))
      const m = jala.get(nama)!
      const titik = g.getAttribute('position')
      let [tampak, dihitung] = [0, 0]
      for (let i = 0; i < titik.count; i += Math.ceil(titik.count / 20)) {
        const v = new Vector3().fromBufferAttribute(titik, i).applyMatrix4(m.matrixWorld)
        const { x, y } = v.clone().project(kamera)
        expect(Math.max(Math.abs(x), Math.abs(y)), `${nama} keluar layar`).toBeLessThan(1)
        sinar.setFromCamera({ x, y } as never, kamera)
        const kena = sinar.intersectObjects(dunia.children)[0]
        dihitung++
        // Titik di sisi belakangnya sendiri tetap dihitung terlihat: yang dicari hanya halangan dari benda lain.
        if (!kena || kena.object === m || kena.distance > v.distanceTo(kamera.position) - 0.05) tampak++
      }
      expect(tampak / dihitung, `${nama} tertutup`).toBeGreaterThan(0.6)
    }
  })
})
