import {
  CircleGeometry, Color, DirectionalLight, Float32BufferAttribute, BufferGeometry, Group, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D,
  PerspectiveCamera, Points, PointsMaterial, Scene, Spherical, Vector3, WebGLRenderer, type Material,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { Bulu, Rupa } from '../game/anak'
import type { NamaHiasan } from '../game/taman'
import type { NamaHewan } from '../tokoh/Hewan'
import { bintik, lebur, type Isi } from './bentuk'
import { HEWAN, manyar, tokohAnak, type Tokoh } from './hewan'
import { HIASAN_3D } from './hiasan'
import { SUDUT, arah, dekati, posisi, seluruhPulau, type Pandangan } from './kamera'
import { JALAN, KOLAM, LETAK_ANAK, LETAK_HIASAN, LETAK_TEMAN, MASJID, POHON, type Letak } from './letak'
import { awan, bulan, jendela, matahari, pengacak, pulau } from './pulau'

export type Penghuni = NamaHiasan | NamaHewan | 'anak' | 'manyar' | 'matahari' | 'bulan' | 'awan'
type Pilihan = {
  anak: { rupa: Rupa; bulu: Bulu }
  malam: boolean
  /** Penghuni yang disentuh, atau yang baru didekati kamera. x dan y titik di atas kepalanya, dalam piksel. */
  onSapa: (siapa: Penghuni, x: number, y: number, disentuh: boolean) => void
  /** HP ini tidak sanggup menggambar dengan lancar. */
  onBerat: () => void
}
export type Panggung = {
  tata: (hiasan: NamaHiasan[], teman: NamaHewan[], baru?: NamaHiasan) => void
  putar: (sisi: -1 | 1) => void
  suasana: (malam: boolean) => void
  buang: () => void
}

/** Ruang di atas bingkai yang ikut digambar, supaya langitnya menyambung sampai ke belakang judul. Sama dengan .kebun-3d di gaya.css. */
const ATAS = 100
/** Kalau tidak disentuh selama ini, semua tertidur dan HP berhenti menggambar. */
const TIDUR = 25
const TERBANG: Partial<Record<Penghuni, { jari: number; laju: number }>> = { pesawat: { jari: 8.4, laju: -0.32 }, merpati: { jari: 5.6, laju: 0.4 }, manyar: { jari: 7, laju: 0.5 } }
const BERAYUN: Penghuni[] = ['perahu', 'ikan', 'bebek', 'capung', 'balon']

type Benda = {
  nama: Penghuni
  induk: Group
  dalam: Group
  letak: Letak
  pusat: Vector3
  jari: number
  hidup: boolean
  mata?: Mesh
  tangan?: Mesh
  gerak?: { cara: 'putar' | 'kepak'; mesh: Mesh[] }
  fase: number
  lahir: number
  lompat: number
  laju: number
  /** 0 di tempatnya, 1 sudah terbang mengitari taman. */
  lepas: number
}

const pegas = (t: number, lama = 0.75) => (t < 0 || t > lama ? 0 : Math.sin((t / lama) * Math.PI))
const membal = (t: number) => (t <= 0 ? 0.001 : t >= 0.9 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t))
const putaran = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/** undefined kalau HP ini tidak punya kartu grafis yang layak. */
export function buatPanggung(wadah: HTMLElement, { anak, malam, onSapa, onBerat }: Pilihan): Panggung | undefined {
  const kanvas = document.createElement('canvas')
  // Tanpa kartu grafis, prosesor yang menggambar dan hasilnya tersendat. Lebih baik langsung memakai taman 2D.
  const context = kanvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true })
  if (!context) return undefined
  const layar = new WebGLRenderer({ canvas: kanvas, context, antialias: true, alpha: true })
  layar.shadowMap.enabled = true
  layar.shadowMap.autoUpdate = false
  wadah.append(kanvas)

  const TENANG = matchMedia('(prefers-reduced-motion: reduce)').matches
  const dunia = new Scene()
  const kamera = new PerspectiveCamera(SUDUT, 1, 1, 200)
  dunia.add(kamera)
  const langit = new HemisphereLight()
  const surya = new DirectionalLight()
  surya.position.set(9, 16, 10)
  surya.castShadow = true
  surya.shadow.mapSize.set(1024, 1024)
  Object.assign(surya.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 2, far: 45 })
  surya.shadow.normalBias = 0.06
  dunia.add(langit, surya)

  const bahan = new MeshLambertMaterial({ vertexColors: true })
  const terang = new MeshBasicMaterial({ vertexColors: true })
  const kaca = new MeshBasicMaterial()
  const lampu = new MeshBasicMaterial()
  const teduh = new MeshBasicMaterial({ color: '#2f6b3f', transparent: true, opacity: 0.28, depthWrite: false })
  const lingkar = new CircleGeometry(0.55, 20).rotateX(-Math.PI / 2)
  const pasang = (isi: Isi, induk: Object3D, b: Material = bahan) => {
    const m = new Mesh(lebur(isi), b)
    induk.add(m)
    return m
  }

  // ---- Yang selalu ada ----
  const letakTanah = [...Object.values(LETAK_HIASAN).filter((l) => !l.y), ...Object.values(LETAK_TEMAN), LETAK_ANAK]
  const terisi = (x: number, z: number) =>
    ((x - KOLAM.x) / (KOLAM.a + 0.5)) ** 2 + ((z - KOLAM.z) / (KOLAM.b + 0.5)) ** 2 < 1 || Math.hypot(x - MASJID.x, z - MASJID.z) < MASJID.jari || z < -7.4 ||
    JALAN.some(([jx, jz]) => Math.hypot(x - jx, z - jz) < 0.65) || POHON.some((p) => Math.hypot(x - p.x, z - p.z) < 0.6) || letakTanah.some((l) => Math.hypot(x - l.x, z - l.z) < 0.6)
  const tanah = pasang(pulau(terisi), dunia)
  tanah.castShadow = tanah.receiveShadow = true
  pasang(jendela(), dunia, kaca).geometry.deleteAttribute('color')

  const benda = new Map<Penghuni, Benda>()
  let detik = 0
  function tambah(nama: Penghuni, letak: Letak, isi: Partial<Tokoh> & { badan: Isi; nyala?: Isi; gerak?: { cara: 'putar' | 'kepak'; isi: Isi; p: [number, number, number] } }, induk: Object3D = dunia, b: Material = bahan): Benda {
    const g = new Group()
    const dalam = new Group()
    g.position.set(letak.x, letak.y ?? 0.03, letak.z)
    g.rotation.y = letak.hadap ?? arah(letak.x, letak.z)
    g.scale.setScalar(letak.besar ?? 1)
    g.add(dalam)
    induk.add(g)
    const badan = pasang(isi.badan, dalam, b)
    badan.geometry.computeBoundingSphere()
    const { center, radius } = badan.geometry.boundingSphere!
    const o: Benda = { nama, induk: g, dalam, letak, pusat: center, jari: radius * (letak.besar ?? 1), hidup: !!isi.mata, fase: letak.x * 1.7 + letak.z, lahir: detik, lompat: -9, laju: 1, lepas: 0 }
    if (isi.mata) {
      // Titik tengahnya digeser ke tinggi mata, supaya berkedip di tempat.
      o.mata = pasang(isi.mata, dalam)
      o.mata.geometry.translate(0, -isi.y!, 0)
      o.mata.position.y = isi.y!
      if (nama !== 'bebek') g.add(new Mesh(lingkar, teduh)).children.at(-1)!.position.y = 0.05
    } else if (!letak.y && !BERAYUN.includes(nama)) badan.castShadow = true
    if (isi.tangan) {
      o.tangan = pasang(isi.tangan.isi, dalam)
      o.tangan.position.set(...isi.tangan.p)
    }
    if (isi.nyala) pasang(isi.nyala, dalam, lampu).geometry.deleteAttribute('color')
    if (isi.gerak) {
      const { cara, isi: bilah, p } = isi.gerak
      const kanan = pasang(bilah, dalam)
      kanan.position.set(...p)
      o.gerak = { cara, mesh: [kanan] }
      if (cara === 'kepak') {
        const kiri = new Mesh(kanan.geometry, bahan)
        kiri.position.set(-p[0], p[1], p[2])
        kiri.scale.x = -1
        dalam.add(kiri)
        o.gerak.mesh.push(kiri)
      }
    }
    benda.set(nama, o)
    return o
  }
  tambah('anak', LETAK_ANAK, tokohAnak(anak.rupa, anak.bulu))
  const m = manyar()
  tambah('manyar', { x: 0, z: 7, y: 4.4, besar: 1.35 }, { badan: m.badan, gerak: { cara: 'kepak', isi: m.sayap, p: [0, 0, 0] } }).lepas = 1

  // Matahari, bulan, dan awan menempel di kamera, jadi selalu ada di langit dari arah mana pun tamannya dilihat.
  const DI_LANGIT: [Penghuni, () => Isi, x: number, y: number, besar: number][] = [['matahari', matahari, 0.7, 0.8, 0.105], ['bulan', bulan, 0.7, 0.8, 0.125], ['awan', awan, -0.62, 0.86, 0.125], ['awan', awan, -0.72, -0.84, 0.15], ['awan', awan, 0.8, -0.72, 0.12]]
  const angkasa = DI_LANGIT.map(([nama, isi, x, y, besar], i) => {
    const o = tambah(nama, { x: 0, z: 0, y: 0 }, { badan: isi() }, kamera, nama === 'awan' ? bahan : terang)
    if (i > 2) benda.delete('awan')
    o.dalam.children[0].castShadow = false
    o.induk.rotation.y = 0
    o.lahir = -9
    return { o, x, y, besar }
  })
  const awanUtama = angkasa[2].o
  benda.set('awan', awanUtama)
  const acak = pengacak(5)
  const acakBintang = Array.from({ length: 90 }, () => [acak() * 2 - 1, 1.5 - acak() * 2.1, 0]).flat()
  const bintang = new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(acakBintang, 3)), new PointsMaterial({ color: '#fff7d0', size: 2.4, sizeAttenuation: false, transparent: true, depthWrite: false }))
  bintang.frustumCulled = false
  kamera.add(bintang)

  // ---- Taburan saat disentuh ----
  const BUTIR = 40
  const taburan = new InstancedMesh(bintik('#fff', [0, 0, 0], 0.13), new MeshBasicMaterial(), BUTIR)
  taburan.geometry.deleteAttribute('color')
  taburan.frustumCulled = false
  const warna = ['#ffd257', '#f26d8d', '#5fc3d8', '#b79cf0', '#ffffff'].map((c) => new Color(c))
  const butir = Array.from({ length: BUTIR }, (_, i) => {
    taburan.setColorAt(i, warna[i % warna.length])
    return { sisa: 0, p: new Vector3(), v: new Vector3() }
  })
  dunia.add(taburan)
  let giliran = 0
  function tabur(p: Vector3, besar = 1) {
    for (let i = 0; i < 12; i++) {
      const b = butir[giliran++ % BUTIR]
      const a = (i / 12) * 2 * Math.PI
      b.sisa = 1
      b.p.copy(p)
      b.v.set(Math.cos(a) * 2.2, 4 + (i % 3), Math.sin(a) * 2.2).multiplyScalar(besar)
    }
  }

  // ---- Kamera ----
  const kendali = new OrbitControls(kamera, kanvas)
  Object.assign(kendali, { enableDamping: true, enablePan: false, minPolarAngle: 0.45, maxPolarAngle: 1.36, rotateSpeed: 0.8 })
  let [lebar, tinggi, rasio] = [0, 0, 1]
  let tuju: (Pandangan & { sampai?: () => void }) | undefined
  let didekati: NamaHiasan | undefined
  const bola = new Spherical()
  const selisih = new Vector3()
  function arahkan(p: Pandangan) {
    kendali.target.set(...p.pusat)
    kamera.position.set(...posisi(p))
  }
  function menuju(p: Pandangan, sampai?: () => void) {
    tuju = { ...p, sampai }
    bangun()
  }
  function langkahKamera(dt: number) {
    if (!tuju) return
    bola.setFromVector3(selisih.copy(kamera.position).sub(kendali.target))
    const k = TENANG ? 1 : 1 - Math.exp(-dt * 3.6)
    const sisaPutar = putaran(tuju.putar - bola.theta)
    const pusat = new Vector3(...tuju.pusat)
    const jarak = Math.abs(sisaPutar) + Math.abs(tuju.rebah - bola.phi) + Math.abs(tuju.jauh / bola.radius - 1) + pusat.distanceTo(kendali.target) / tuju.jauh
    const t = kendali.target.lerp(pusat, k)
    arahkan({ pusat: [t.x, t.y, t.z], putar: bola.theta + sisaPutar * k, rebah: bola.phi + (tuju.rebah - bola.phi) * k, jauh: bola.radius + (tuju.jauh - bola.radius) * k })
    if (jarak < 0.02 || TENANG) {
      const { sampai } = tuju
      tuju = undefined
      sampai?.()
    }
  }
  const pandanganWajar = () => (didekati ? dekati(LETAK_HIASAN[didekati], rasio) : seluruhPulau(rasio))
  let kepadatan = Math.min(devicePixelRatio, 2)
  function ukur() {
    const pertama = !lebar
    const [l, t] = [wadah.clientWidth, wadah.clientHeight - ATAS]
    if (l < 1 || t < 1) return
    lebar = l
    tinggi = t
    rasio = lebar / tinggi
    layar.setPixelRatio(kepadatan)
    layar.setSize(lebar, tinggi + ATAS)
    kamera.setViewOffset(lebar, tinggi, 0, -ATAS, lebar, tinggi + ATAS)
    const { jauh } = seluruhPulau(rasio)
    kendali.minDistance = jauh * 0.3
    kendali.maxDistance = jauh * 1.1
    // Panel di bawahnya berubah tinggi waktu memilih hadiah. Kameranya menyesuaikan perlahan, kecuali saat baru dibuka.
    if (pertama) arahkan(pandanganWajar())
    else menuju({ ...pandanganWajar(), putar: didekati ? pandanganWajar().putar : kendali.getAzimuthalAngle() }, tuju?.sampai)
    bangun()
  }

  // ---- Sentuhan ----
  const titik = new Vector3()
  /** Titik di layar, dalam piksel dari kiri atas wadah. */
  function proyeksi(v: Vector3) {
    v.project(kamera)
    return [((v.x + 1) / 2) * lebar, ((1 - v.y) / 2) * (tinggi + ATAS)] as const
  }
  function puncak(o: Benda) {
    const [x, y] = proyeksi(o.dalam.localToWorld(titik.copy(o.pusat).setY(o.pusat.y + o.jari / (o.letak.besar ?? 1))))
    return [x, y] as const
  }
  function sapa(o: Benda, disentuh: boolean) {
    o.lompat = detik
    if (o.gerak?.cara === 'putar') o.laju = 11
    kendali.update()
    kamera.updateMatrixWorld()
    o.induk.updateWorldMatrix(true, true)
    if (o.induk.parent === dunia && !TENANG) tabur(o.dalam.localToWorld(titik.copy(o.pusat)))
    const [x, y] = puncak(o)
    onSapa(o.nama, x, y, disentuh)
  }
  let tekan: [number, number] | undefined
  const saatTekan = (e: PointerEvent) => { tekan = e.isPrimary ? [e.clientX, e.clientY] : undefined; bangun() }
  const saatLepas = (e: PointerEvent) => {
    if (!tekan || Math.hypot(e.clientX - tekan[0], e.clientY - tekan[1]) > 10) return
    const kotak = kanvas.getBoundingClientRect()
    // Jari anak jarang tepat, jadi yang dicari penghuni terdekat, bukan yang persis di bawah jarinya.
    let pilihan: { o: Benda; nilai: number } | undefined
    for (const o of [...benda.values(), ...angkasa.slice(3).map((a) => a.o)]) {
      if (!o.induk.visible) continue
      const pusat = o.dalam.localToWorld(titik.copy(o.pusat))
      const jauh = pusat.distanceTo(kamera.position)
      const jari = Math.max(24, ((o.jari * (o.induk.parent === kamera ? o.induk.scale.x : 1)) / jauh / Math.tan((SUDUT * Math.PI) / 360)) * (tinggi / 2) * 0.8)
      const [x, y] = proyeksi(pusat)
      const nilai = Math.hypot(e.clientX - kotak.left - x, e.clientY - kotak.top - y) / jari
      if (nilai < 1 && (!pilihan || nilai < pilihan.nilai)) pilihan = { o, nilai }
    }
    if (pilihan) sapa(pilihan.o, true)
  }
  kanvas.addEventListener('pointerdown', saatTekan)
  kanvas.addEventListener('pointerup', saatLepas)
  kanvas.addEventListener('wheel', bangun, { passive: true })
  kendali.addEventListener('start', () => { tuju = undefined })
  kendali.addEventListener('change', () => { sentuhan = detik })

  // ---- Suasana ----
  const SUASANA: [Color, siang: string, malam: string][] = [[langit.color, '#ffffff', '#a9b4f7'], [langit.groundColor, '#b9d9a8', '#5a66a6'], [surya.color, '#fff3dd', '#b9c4ff'], [kaca.color, '#8ecbe8', '#ffd76a'], [lampu.color, '#ffe9a6', '#ffdf7e']]
  let [gelap, tujuGelap] = [+malam, +malam]
  function terapkanSuasana() {
    for (const [c, a, b] of SUASANA) c.lerpColors(new Color(a), new Color(b), gelap)
    langit.intensity = 2.1 + gelap * 0.5
    surya.intensity = 2.3 - gelap * 0.6
    bintang.material.opacity = gelap
  }
  terapkanSuasana()

  // ---- Gerakan ----
  function tataAngkasa() {
    const jauh = 62
    const [w, t] = [Math.tan((SUDUT * Math.PI) / 360) * jauh * rasio, Math.tan((SUDUT * Math.PI) / 360) * jauh]
    const geser = Math.sin(kendali.getAzimuthalAngle())
    for (const { o, x, y, besar } of angkasa) {
      const awanan = o.nama === 'awan'
      const nyata = awanan ? 1 : o.nama === 'bulan' ? Math.max(0, gelap * 2 - 1) : Math.max(0, 1 - gelap * 2)
      const lompat = pegas(detik - o.lompat)
      o.induk.visible = nyata > 0
      o.induk.position.set((x - (awanan ? geser * 0.08 : 0)) * w, (y + lompat * 0.06 + (TENANG ? 0 : Math.sin(detik * 0.7 + x * 9) * 0.012)) * t, -jauh)
      o.induk.scale.setScalar(Math.min(w, t) * besar * Math.max(nyata, 0.001))
      if (o.nama === 'matahari') o.dalam.rotation.z = Math.sin(detik * 0.8) * 0.14
    }
    bintang.position.z = -jauh * 1.4
    bintang.scale.set(w * 1.4, t * 1.4, 1)
  }
  function gerakkan(dt: number) {
    const s = detik
    const putar = kendali.getAzimuthalAngle()
    for (const o of benda.values()) {
      if (o.induk.parent === kamera) continue
      const { letak, dalam, induk, fase } = o
      const umur = s - o.lahir
      const lompat = TENANG ? 0 : pegas(s - o.lompat)
      const besar = (letak.besar ?? 1) * (TENANG ? 1 : membal(umur))
      let tekuk = 1
      if (o.hidup && !TENANG) {
        tekuk = 1 + Math.sin(s * 2.1 + fase) * 0.014 + 0.12 * lompat - 0.16 * pegas(s - o.lompat - 0.68, 0.4)
        // Teman-teman menoleh ke arah anak yang melihatnya, dari sisi mana pun taman diputar.
        const hadap = putar + Math.sin(s * 0.5 + fase) * 0.22 + arah(letak.x, letak.z) * 0.35
        induk.rotation.y += putaran(hadap - induk.rotation.y) * Math.min(1, dt * 3)
        dalam.rotation.y = lompat ? ((s - o.lompat) / 0.75) * 2 * Math.PI : 0
      } else if (o.hidup) induk.rotation.y = putar + arah(letak.x, letak.z) * 0.35
      else tekuk = 1 + 0.1 * lompat
      induk.scale.set(besar / Math.sqrt(tekuk), besar * tekuk, besar / Math.sqrt(tekuk))
      dalam.position.y = lompat * (o.nama === 'roket' ? 5.5 : o.hidup ? 1.1 : 0.45)
      if (o.mata) o.mata.scale.y = !TENANG && (tidur || (s + fase * 2.3) % 4.2 < 0.14) ? 0.12 : 1
      if (TENANG) continue
      if (o.tangan) o.tangan.rotation.z = 0.25 + Math.sin(s * 5) * 0.28
      if (o.gerak?.cara === 'putar') {
        o.laju += (0.8 - o.laju) * dt * 0.7
        o.gerak.mesh[0].rotation.z -= o.laju * dt
      } else if (o.gerak) {
        const kepak = Math.sin(s * (o.nama === 'capung' ? 34 : 13) + fase) * (o.nama === 'capung' ? 0.32 : 0.62)
        o.gerak.mesh[0].rotation.z = kepak
        o.gerak.mesh[1].rotation.z = -kepak
      }
      if (BERAYUN.includes(o.nama)) {
        induk.position.y = (letak.y ?? 0.03) + Math.sin(s * 1.5 + fase) * (letak.y ? 0.14 : 0.035)
        if (o.nama !== 'capung') dalam.rotation.z = Math.sin(s * 1.2 + fase) * 0.05
        if (o.nama === 'capung') induk.position.x = letak.x + Math.sin(s * 0.6) * 0.8
      }
      const terbang = TERBANG[o.nama]
      if (terbang) {
        // Yang baru didapat diam dulu di dekat kamera, baru terbang setelah anak selesai melihatnya.
        o.lepas = didekati === o.nama ? 0 : Math.min(1, o.lepas + dt * 0.4)
        const a = s * terbang.laju + fase
        const maju = Math.sign(terbang.laju)
        induk.position.set(letak.x + (Math.sin(a) * terbang.jari - letak.x) * o.lepas, letak.y! + (o.lepas * 1.2 + Math.sin(s * 1.1 + fase) * 0.3), letak.z + (Math.cos(a) * terbang.jari - letak.z) * o.lepas)
        induk.rotation.y = arah(letak.x, letak.z) * (1 - o.lepas) + (a + (maju * Math.PI) / 2) * o.lepas
        dalam.rotation.z = -0.2 * maju * o.lepas
      }
    }
    butir.forEach((b, i) => {
      if (b.sisa > 0) {
        b.sisa -= dt * 1.15
        b.v.y -= dt * 9
        b.p.addScaledVector(b.v, dt)
      }
      alat.position.copy(b.p)
      alat.scale.setScalar(Math.max(b.sisa, 0.0001))
      alat.updateMatrix()
      taburan.setMatrixAt(i, alat.matrix)
    })
    taburan.instanceMatrix.needsUpdate = true
  }
  const alat = new Object3D()

  // ---- Putaran gambar ----
  const antre: (() => void)[] = []
  let sentuhan = 0
  let bayangan = 0
  let tidur = false
  let jalan = false
  let lalu = 0
  let sisa = 0
  let contoh: number[] = []
  function bangun() {
    sentuhan = detik
    tidur = false
    if (jalan) return
    jalan = true
    lalu = performance.now()
    contoh = []
    layar.setAnimationLoop(gambar)
  }
  /** Tiap beberapa puluh gambar diperiksa: kalau tersendat, ketajamannya diturunkan dulu, lalu menyerah ke taman 2D. */
  function periksa(jeda: number) {
    if (antre.length || jeda > 1000) return
    contoh.push(jeda)
    if (contoh.length < 30) return
    const tengah = contoh.sort((a, b) => a - b)[15]
    contoh = []
    if (tengah > 40 && kepadatan > 1) {
      kepadatan = 1
      ukur()
    } else if (tengah > 75) onBerat()
  }
  function gambar(kini: number) {
    const jeda = kini - lalu
    lalu = kini
    periksa(jeda)
    sisa += Math.min(jeda / 1000, 0.1)
    // 30 gambar per detik cukup kalau hanya bergerak pelan. Saat disentuh atau kameranya berjalan, secepat yang HP sanggup.
    if (!tuju && detik - sentuhan > 1.5 && sisa < 1 / 31) return
    const dt = sisa
    sisa = 0
    detik += dt
    antre.shift()?.()
    langkahKamera(dt)
    kendali.update()
    if (gelap !== tujuGelap) {
      gelap = TENANG ? tujuGelap : Math.max(0, Math.min(1, gelap + Math.sign(tujuGelap - gelap) * dt * 0.9))
      terapkanSuasana()
    }
    tidur = !TENANG && detik - sentuhan > TIDUR
    gerakkan(dt)
    tataAngkasa()
    if (bayangan && detik > bayangan && !antre.length) {
      bayangan = 0
      layar.shadowMap.needsUpdate = true
    }
    layar.render(dunia, kamera)
    if (tidur || (TENANG && !antre.length && !bayangan && !tuju && gelap === tujuGelap && detik - sentuhan > 0.5)) {
      jalan = false
      layar.setAnimationLoop(null)
    }
  }

  // Kartu grafis bisa diambil sistem saat aplikasi lama di belakang. Kalau tidak segera dikembalikan, pakai taman 2D.
  let menungguPulih = 0
  const saatHilang = () => { menungguPulih = window.setTimeout(onBerat, 3000) }
  const saatPulih = () => { clearTimeout(menungguPulih); layar.shadowMap.needsUpdate = true; bangun() }
  kanvas.addEventListener('webglcontextlost', saatHilang)
  kanvas.addEventListener('webglcontextrestored', saatPulih)
  const pantau = new ResizeObserver(ukur)
  pantau.observe(wadah)
  layar.shadowMap.needsUpdate = true
  ukur()

  function hapus(nama: Penghuni) {
    const o = benda.get(nama)
    if (!o) return
    o.dalam.traverse((x) => { if (x instanceof Mesh) x.geometry.dispose() })
    o.induk.removeFromParent()
    benda.delete(nama)
  }
  let ditata = new Set<Penghuni>()
  return {
    tata(hiasan, teman, baru) {
      const mau = new Set<Penghuni>([...hiasan, ...teman])
      for (const n of ditata) if (!mau.has(n)) hapus(n)
      // Dirakit satu per satu di sela gambar, supaya HP tidak macet waktu tamannya penuh.
      for (const n of hiasan) if (!ditata.has(n)) antre.push(() => { tambah(n, LETAK_HIASAN[n], HIASAN_3D[n]()).lepas = n === baru ? 0 : 1; bayangan = detik + 1 })
      for (const n of teman) if (!ditata.has(n)) antre.push(() => { tambah(n, LETAK_TEMAN[n], HEWAN[n]()) })
      ditata = mau
      if (baru !== didekati) {
        didekati = baru
        menuju(pandanganWajar(), baru && (() => { const o = benda.get(baru); if (o) sapa(o, false) }))
      }
      bangun()
    },
    putar: (sisi) => menuju({ ...seluruhPulau(rasio), putar: (tuju?.putar ?? kendali.getAzimuthalAngle()) - sisi * 0.8 }),
    suasana(malam) {
      tujuGelap = +malam
      bangun()
    },
    buang() {
      layar.setAnimationLoop(null)
      jalan = true // Sentuhan terakhir tidak boleh menyalakannya lagi.
      pantau.disconnect()
      clearTimeout(menungguPulih)
      kanvas.removeEventListener('webglcontextlost', saatHilang)
      kendali.dispose()
      dunia.traverse((x) => { if (x instanceof Mesh || x instanceof Points) x.geometry.dispose() })
      for (const b of [bahan, terang, kaca, lampu, teduh, taburan.material as Material, bintang.material]) b.dispose()
      taburan.dispose()
      surya.dispose()
      layar.dispose()
      layar.forceContextLoss()
      kanvas.remove()
    },
  }
}
