import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { sebutAnak, type Anak } from '../game/anak'
import { bunyikan, type Bunyi } from '../game/efek'
import { HIASAN, type NamaHiasan } from '../game/taman'
import type { Panggung, Penghuni } from '../taman3d/panggung'
import type { NamaHewan } from '../tokoh/Hewan'
import { sebutHewan } from '../tokoh/teman'

type Props = {
  anak: Anak
  hiasan: NamaHiasan[]
  teman: NamaHewan[]
  baru?: NamaHiasan
  gelap: boolean
  onGelap: (gelap: boolean) => void
  /** HP ini tidak bisa atau tidak lancar menggambar 3D. */
  onGagal: () => void
}

/** Taman 3D. Mesin gambarnya baru diunduh waktu layar ini dibuka, supaya beranda dan permainan tetap ringan. */
export function Kebun3D({ anak, hiasan, teman, baru, gelap, onGelap, onGagal }: Props) {
  const wadah = useRef<HTMLDivElement>(null)
  const panggung = useRef<Panggung>(undefined)
  const [siap, setSiap] = useState(false)
  const [sebutan, setSebutan] = useState<{ teks: string; x: number; y: number; ke: number }>()

  const namai = (n: Penghuni) =>
    n in HIASAN ? HIASAN[n as NamaHiasan] : sebutHewan(n as NamaHewan) ?? { anak: anak.nama || 'Aku', manyar: 'Manyar', matahari: 'Matahari', bulan: 'Bulan', awan: 'Awan' }[n as string]!

  const saatSapa = useEffectEvent((siapa: Penghuni, x: number, y: number, disentuh: boolean) => {
    if (disentuh) bunyikan(siapa === 'manyar' ? 'kicau' : sebutHewan(siapa as NamaHewan) ? (siapa as Bunyi) : 'pluk')
    setSebutan((s) => ({ teks: namai(siapa), x, y, ke: (s?.ke ?? 0) + 1 }))
  })
  const gagal = useEffectEvent(onGagal)
  const suasanaAwal = useEffectEvent(() => gelap)
  const { rupa, bulu } = anak

  useEffect(() => {
    let batal = false
    import('../taman3d/panggung')
      .then(({ buatPanggung }) => {
        if (batal) return
        panggung.current = buatPanggung(wadah.current!, { anak: { rupa: rupa!, bulu }, malam: suasanaAwal(), onSapa: (...a) => saatSapa(...a), onBerat: () => gagal() })
        if (panggung.current) setSiap(true)
        else gagal()
      })
      // Bagian 3D tidak terunduh, atau HP menolak menggambarnya.
      .catch(() => { if (!batal) gagal() })
    return () => {
      batal = true
      panggung.current?.buang()
      panggung.current = undefined
      setSiap(false)
    }
  }, [rupa, bulu])

  useEffect(() => { if (siap) panggung.current?.tata(hiasan, teman, baru) })
  useEffect(() => { if (siap) panggung.current?.suasana(gelap) }, [siap, gelap])
  useEffect(() => {
    if (!sebutan) return
    const t = setTimeout(() => setSebutan(undefined), 1900)
    return () => clearTimeout(t)
  }, [sebutan])

  const isi = [...hiasan.map((n) => HIASAN[n]), ...teman.map((n) => sebutHewan(n))]
  return (
    <div className="kebun-bingkai">
      <div className={siap ? 'kebun-3d siap' : 'kebun-3d'} ref={wadah} role="img" aria-label={`Taman ${sebutAnak(anak)}${isi.length ? `, berisi ${isi.join(', ')}` : ', belum ada hiasan'}`}>
        {sebutan && <span key={sebutan.ke} className="sebutan" style={{ left: `clamp(64px, ${sebutan.x}px, 100% - 64px)`, top: `clamp(150px, ${sebutan.y}px, 100% - 70px)` }} aria-hidden="true">{sebutan.teks}</span>}
      </div>
      {siap ? (
        <div className="putar-taman">
          <button type="button" className="geser" onClick={() => panggung.current?.putar(-1)} aria-label="Putar taman ke kiri"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10c2 5 13 6 16 0M4 10l0 6M4 10l6 0" /></svg></button>
          <button type="button" className="geser" onClick={() => onGelap(!gelap)} aria-label={gelap ? 'Jadikan siang' : 'Jadikan malam'}><svg viewBox="0 0 24 24" aria-hidden="true">{gelap ? <><circle cx="12" cy="12" r="4.200" /><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" /></> : <path d="M19 14.500A8 8 0 0 1 9.500 5a7.800 7.800 0 1 0 9.500 9.500z" />}</svg></button>
          <button type="button" className="geser" onClick={() => panggung.current?.putar(1)} aria-label="Putar taman ke kanan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c-2 5-13 6-16 0M20 10l0 6M20 10l-6 0" /></svg></button>
        </div>
      ) : <p className="menunggu-taman">Tamannya sedang disiapkan</p>}
    </div>
  )
}
