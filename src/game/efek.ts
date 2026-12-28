import type { NamaHewan } from '../tokoh/Hewan'

/**
 * Efek suara, semuanya dibuat dari rumus: tanpa berkas unduhan, jadi tetap berbunyi tanpa internet.
 * Aturan adab: hanya ketukan kayu, kicau burung, dan suara hewan, tidak ada nada lagu. Selama ayat dibacakan tidak ada efek
 * yang boleh berbunyi. Itu dijaga di sini lewat tahanEfek(), yang dipanggil pemutar ayat di suara.ts, bukan oleh tiap layar.
 */
export type Bunyi = 'ketuk' | 'salah' | 'kicau' | 'pluk' | 'selesai' | NamaHewan

type Titik = [detik: number, hertz: number][]
type Saring = { jenis?: BiquadFilterType; f: Titik; q?: number }
type Ruang = { c: BaseAudioContext; ke: AudioNode; t: number }

function gerakkan(p: AudioParam, t: number, titik: Titik) {
  p.setValueAtTime(titik[0][1], t + titik[0][0])
  for (const [d, h] of titik.slice(1)) p.exponentialRampToValueAtTime(h, t + d)
}

/** Dari sumber ke keluaran: beberapa saringan sejajar (membentuk "mulut" hewan), lalu keras-lembutnya. */
function salurkan({ c, ke, t }: Ruang, sumber: AudioScheduledSourceNode, lama: number, keras: number, masuk: number, saring: Saring[]) {
  const amplop = c.createGain()
  amplop.gain.setValueAtTime(0.0001, t)
  amplop.gain.exponentialRampToValueAtTime(keras, t + masuk)
  amplop.gain.setValueAtTime(keras, t + Math.max(masuk, lama * 0.6))
  amplop.gain.exponentialRampToValueAtTime(0.0001, t + lama)
  if (!saring.length) sumber.connect(amplop)
  for (const s of saring) {
    const f = c.createBiquadFilter()
    f.type = s.jenis ?? 'bandpass'
    f.Q.value = s.q ?? 5
    gerakkan(f.frequency, t, s.f)
    sumber.connect(f).connect(amplop)
  }
  amplop.connect(ke)
  sumber.start(t)
  sumber.stop(t + lama + 0.02)
  return amplop
}

type Nada = { mulai?: number; lama: number; jenis?: OscillatorType; tinggi: Titik; keras: number; masuk?: number; saring?: Saring[]; getar?: { laju: number; dalam: number } }
function nada(r: Ruang, { mulai = 0, lama, jenis = 'sine', tinggi, keras, masuk = 0.012, saring = [], getar }: Nada) {
  const di = { ...r, t: r.t + mulai }
  const o = r.c.createOscillator()
  o.type = jenis
  gerakkan(o.frequency, di.t, tinggi)
  const amplop = salurkan(di, o, lama, keras, masuk, saring)
  if (!getar) return
  // Suara mengembik dan menggeram: keras-lembutnya bergetar cepat.
  const g = r.c.createOscillator(), dalam = r.c.createGain()
  const lapis = r.c.createGain()
  g.frequency.value = getar.laju
  dalam.gain.value = getar.dalam
  amplop.disconnect()
  amplop.connect(lapis).connect(r.ke)
  lapis.gain.value = 1 - getar.dalam
  g.connect(dalam).connect(lapis.gain)
  g.start(di.t)
  g.stop(di.t + lama + 0.02)
}

let derau: AudioBuffer | undefined
function desis(r: Ruang, { mulai = 0, lama, keras, saring }: { mulai?: number; lama: number; keras: number; saring: Saring[] }) {
  if (derau?.sampleRate !== r.c.sampleRate) {
    derau = r.c.createBuffer(1, r.c.sampleRate, r.c.sampleRate)
    const isi = derau.getChannelData(0)
    for (let i = 0; i < isi.length; i++) isi[i] = Math.random() * 2 - 1
  }
  const s = r.c.createBufferSource()
  s.buffer = derau
  salurkan({ ...r, t: r.t + mulai }, s, lama, keras, 0.004, saring)
}

const kayu = (r: Ruang, mulai: number, f: number, keras = 0.5) => {
  nada(r, { mulai, lama: 0.09, tinggi: [[0, f], [0.09, f * 0.92]], keras, masuk: 0.002 })
  nada(r, { mulai, lama: 0.04, tinggi: [[0, f * 2.7], [0.04, f * 2.6]], keras: keras * 0.35, masuk: 0.002 })
}
const cuit = (r: Ruang, mulai: number, f: number, keras = 0.22) =>
  nada(r, { mulai, lama: 0.1, tinggi: [[0, f], [0.04, f * 1.32], [0.1, f * 0.9]], keras, masuk: 0.01 })
const kunyah = (r: Ruang, mulai: number, f: number, keras = 0.7) => desis(r, { mulai, lama: 0.075, keras, saring: [{ f: [[0, f], [0.07, f * 0.6]], q: 1.6 }] })
const mulut = (...f: Titik[]): Saring[] => f.map((t) => ({ f: t, q: 4 }))

const BUNYI: Record<Bunyi, (r: Ruang) => void> = {
  // Tinggi ketukannya diacak sedikit supaya tidak membosankan, tetapi tidak naik berurutan seperti lagu.
  ketuk: (r) => kayu(r, 0, 820 + Math.random() * 120),
  salah: (r) => { kayu(r, 0, 300, 0.42); kayu(r, 0.13, 250, 0.36) },
  kicau: (r) => { cuit(r, 0, 2700); cuit(r, 0.13, 3000) },
  pluk: (r) => nada(r, { lama: 0.12, tinggi: [[0, 380], [0.1, 920]], keras: 0.4, masuk: 0.006 }),
  selesai: (r) => { for (const [m, f] of [[0, 2600], [0.12, 3100], [0.3, 2800], [0.42, 2500], [0.52, 3200], [0.74, 2900]]) cuit(r, m, f, 0.24) },

  kucing: (r) => nada(r, { lama: 0.62, jenis: 'sawtooth', tinggi: [[0, 430], [0.14, 700], [0.36, 640], [0.62, 390]], keras: 0.9, masuk: 0.07, saring: mulut([[0, 450], [0.2, 950], [0.6, 480]], [[0, 2300], [0.2, 1700], [0.6, 950]]) }),
  kelinci: (r) => {
    for (const m of [0, 0.2]) nada(r, { mulai: m, lama: 0.12, tinggi: [[0, 210], [0.12, 80]], keras: 0.7, masuk: 0.004 })
    for (const m of [0.42, 0.54]) nada(r, { mulai: m, lama: 0.07, tinggi: [[0, 1500], [0.07, 2100]], keras: 0.2 })
  },
  ayam: (r) => {
    const suku = (mulai: number, lama: number, tinggi: Titik) => nada(r, { mulai, lama, jenis: 'sawtooth', tinggi, keras: 0.85, masuk: 0.02, saring: mulut([[0, 1150]], [[0, 2700]]) })
    suku(0, 0.14, [[0, 480], [0.14, 580]])
    suku(0.17, 0.13, [[0, 560], [0.13, 640]])
    suku(0.33, 0.12, [[0, 640], [0.12, 780]])
    suku(0.47, 0.6, [[0, 820], [0.2, 900], [0.6, 520]])
  },
  domba: (r) => nada(r, { lama: 0.8, jenis: 'sawtooth', tinggi: [[0, 290], [0.12, 340], [0.8, 285]], keras: 0.95, masuk: 0.06, saring: mulut([[0, 500], [0.15, 720]], [[0, 1500], [0.15, 1850]]), getar: { laju: 9, dalam: 0.42 } }),
  kurakura: (r) => { kayu(r, 0, 460, 0.5); kayu(r, 0.3, 410, 0.45); nada(r, { mulai: 0.62, lama: 0.13, tinggi: [[0, 240], [0.12, 560]], keras: 0.4 }) },
  jerapah: (r) => { for (const m of [0, 0.19, 0.38, 0.57]) kunyah(r, m, 1300); nada(r, { mulai: 0.72, lama: 0.28, jenis: 'triangle', tinggi: [[0, 190], [0.12, 230], [0.28, 170]], keras: 0.5, masuk: 0.05 }) },
  hantu: (r) => {
    const huu = (mulai: number, lama: number, f: number) => nada(r, { mulai, lama, jenis: 'triangle', tinggi: [[0, f * 0.92], [lama * 0.3, f], [lama, f * 0.86]], keras: 0.6, masuk: 0.05 })
    huu(0, 0.26, 370); huu(0.38, 0.16, 360); huu(0.58, 0.48, 380)
  },
  bebek: (r) => { for (const [m, k] of [[0, 1], [0.19, 0.9], [0.38, 0.8]]) nada(r, { mulai: m, lama: 0.14, jenis: 'sawtooth', tinggi: [[0, 270], [0.14, 195]], keras: k, masuk: 0.012, saring: [{ f: [[0, 1250], [0.14, 850]], q: 6 }, { f: [[0, 2500]], q: 5 }] }) },
  panda: (r) => { for (const m of [0, 0.13, 0.34, 0.47]) kunyah(r, m, 2900, 0.8); nada(r, { mulai: 0.64, lama: 0.3, jenis: 'triangle', tinggi: [[0, 150], [0.1, 175], [0.3, 140]], keras: 0.6, masuk: 0.06 }) },
  unta: (r) => nada(r, { lama: 0.85, jenis: 'sawtooth', tinggi: [[0, 125], [0.3, 175], [0.85, 105]], keras: 0.95, masuk: 0.1, saring: mulut([[0, 380], [0.35, 620], [0.85, 360]], [[0, 1000], [0.35, 1250], [0.85, 900]]), getar: { laju: 21, dalam: 0.32 } }),
  gajah: (r) => nada(r, { lama: 0.8, jenis: 'sawtooth', tinggi: [[0, 310], [0.16, 640], [0.5, 580], [0.8, 430]], keras: 0.85, masuk: 0.04, saring: mulut([[0, 800], [0.2, 1250], [0.8, 850]], [[0, 1900], [0.2, 2700], [0.8, 1800]]), getar: { laju: 27, dalam: 0.22 } }),
  singa: (r) => nada(r, { lama: 0.7, jenis: 'sawtooth', tinggi: [[0, 190], [0.18, 285], [0.7, 150]], keras: 0.95, masuk: 0.08, saring: mulut([[0, 480], [0.22, 980], [0.7, 460]], [[0, 1300], [0.22, 1900], [0.7, 1100]]), getar: { laju: 27, dalam: 0.45 } }),
  pinguin: (r) => { for (const [m, f] of [[0, 360], [0.17, 390], [0.34, 430]]) nada(r, { mulai: m, lama: 0.13, jenis: 'sawtooth', tinggi: [[0, f], [0.05, f * 1.2], [0.13, f * 0.95]], keras: 0.85, masuk: 0.015, saring: [{ f: [[0, 1500]], q: 5 }, { f: [[0, 2600]], q: 5 }] }) },
  koala: (r) => { for (const m of [0, 0.16, 0.32]) kunyah(r, m, 2000, 0.75); nada(r, { mulai: 0.5, lama: 0.36, jenis: 'triangle', tinggi: [[0, 215], [0.12, 260], [0.36, 175]], keras: 0.55, masuk: 0.07 }) },
  rusa: (r) => { kayu(r, 0, 620, 0.42); kayu(r, 0.12, 560, 0.42); nada(r, { mulai: 0.32, lama: 0.4, jenis: 'triangle', tinggi: [[0, 540], [0.12, 720], [0.4, 500]], keras: 0.5, masuk: 0.05, getar: { laju: 11, dalam: 0.25 } }) },
}
export const SEMUA_BUNYI = Object.keys(BUNYI) as Bunyi[]

/** Menyusun satu bunyi di ruang suara mana pun. Dipisah supaya bisa diukur tanpa pengeras suara. */
export function susunBunyi(c: BaseAudioContext, bunyi: Bunyi, t: number): GainNode {
  const keras = c.createGain()
  keras.gain.value = 0.5
  const rata = c.createDynamicsCompressor()
  keras.connect(rata).connect(c.destination)
  BUNYI[bunyi]({ c, ke: keras, t })
  return keras
}

const KUNCI = 'untai:efek'
let nyala = (() => {
  try {
    return localStorage.getItem(KUNCI) !== 'mati'
  } catch {
    return true
  }
})()
export const efekNyala = () => nyala
export function aturEfek(baru: boolean) {
  nyala = baru
  try {
    localStorage.setItem(KUNCI, baru ? 'nyala' : 'mati')
  } catch {
    // Penyimpanan diblokir: pilihannya berlaku sampai aplikasi ditutup.
  }
}

let ruang: AudioContext | undefined
let berbunyi: { g: GainNode; mulai: number }[] = []
let ditahan = false
let istirahat: ReturnType<typeof setTimeout> | undefined

/** Mulai sekarang tidak ada efek, dan yang masih berbunyi langsung dipadamkan. */
export function tahanEfek() {
  ditahan = true
  const kini = ruang?.currentTime ?? 0
  for (const { g, mulai } of berbunyi) {
    // Yang belum mulai diputus. Mesin suara bisa mengaku menyala sebelum jamnya berjalan, jadi memadamkannya pelan-pelan
    // masih menyisakan bunyi di awal ayat. Yang sudah terdengar dipadamkan halus supaya tidak meletup.
    if (mulai < kini) g.gain.setTargetAtTime(0, kini, 0.008)
    else g.disconnect()
  }
  berbunyi = []
}
export const lepasEfek = () => { ditahan = false }

/** Panggil dari dalam ketukan. Browser baru mengizinkan suara setelah layarnya pernah diketuk. */
export function bunyikan(bunyi: Bunyi, tunda = 0) {
  if (!nyala || ditahan || typeof AudioContext === 'undefined') return
  try {
    const c = (ruang ??= new AudioContext())
    const diminta = performance.now()
    // Disusun setelah mesin suaranya menyala. Kalau disusun lebih dulu, bunyinya bisa menyusul di tengah ayat.
    c.resume().then(() => {
      if (ditahan || performance.now() - diminta > 500) return
      const mulai = c.currentTime + 0.01 + tunda
      berbunyi = [...berbunyi.slice(-5), { g: susunBunyi(c, bunyi, mulai), mulai }]
      // Pengeras suara dilepas lagi kalau sudah sepi, supaya baterai tidak terpakai diam-diam.
      clearTimeout(istirahat)
      istirahat = setTimeout(() => { berbunyi = []; void c.suspend() }, 3000 + tunda * 1000)
    }).catch(() => {}) // Mesin suaranya tidak diizinkan menyala: permainan tetap jalan tanpa efek.
  } catch {
    // HP tanpa Web Audio: sama, tanpa efek.
  }
}
