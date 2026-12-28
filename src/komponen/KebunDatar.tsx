import { useLayoutEffect, useRef, useState } from 'react'
import type { NamaHiasan } from '../game/taman'
import type { NamaHewan } from '../tokoh/Hewan'
import { Kebun } from '../tokoh/Kebun'
import { tempatHiasan } from '../tokoh/letak'

/** Taman 2D yang digeser ke samping, untuk HP yang tidak sanggup menggambar taman 3D. */
export function KebunDatar({ hiasan, teman, baru }: { hiasan: NamaHiasan[]; teman: NamaHewan[]; baru?: NamaHiasan }) {
  const [sisi, setSisi] = useState({ kiri: false, kanan: false })
  const gulir = useRef<HTMLDivElement>(null)

  /** Bagian kebun yang sedang di tengah layar, 0 sampai 1. */
  const tengah = useRef(0.5)

  function saatGeser() {
    const g = gulir.current!
    tengah.current = (g.scrollLeft + g.clientWidth / 2) / g.scrollWidth
    const kiri = g.scrollLeft > 8
    const kanan = g.scrollLeft < g.scrollWidth - g.clientWidth - 8
    setSisi((s) => (s.kiri === kiri && s.kanan === kanan ? s : { kiri, kanan }))
  }
  function tengahkan() {
    const g = gulir.current!
    g.scrollLeft = tengah.current * g.scrollWidth - g.clientWidth / 2
    saatGeser()
  }
  // Panel di bawahnya berubah tinggi, jadi ukuran kebun ikut berubah. Bagian yang sedang dilihat dipertahankan.
  useLayoutEffect(() => {
    const pantau = new ResizeObserver(tengahkan)
    pantau.observe(gulir.current!)
    return () => pantau.disconnect()
  }, [])
  // Hiasan yang baru dipasang dibawa ke tengah layar.
  useLayoutEffect(() => {
    if (baru) tengah.current = tempatHiasan(baru)
    tengahkan()
  }, [baru])

  const geser = (arah: -1 | 1) => gulir.current!.scrollBy({ left: arah * gulir.current!.clientWidth * 0.7, behavior: 'smooth' })

  return (
    <div className="kebun-bingkai">
      <div className="kebun-gulir" ref={gulir} onScroll={saatGeser}>
        <Kebun hiasan={hiasan} teman={teman} baru={baru} />
      </div>
      {sisi.kiri && <button type="button" className="geser kiri" onClick={() => geser(-1)} aria-label="Geser taman ke kiri"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg></button>}
      {sisi.kanan && <button type="button" className="geser kanan" onClick={() => geser(1)} aria-label="Geser taman ke kanan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>}
    </div>
  )
}
