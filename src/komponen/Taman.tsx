import { useLayoutEffect, useRef, useState } from 'react'
import { SURAH } from '../data/daftar'
import { sebutAnak, type Anak } from '../game/anak'
import { bunyikan } from '../game/efek'
import type { Hari } from '../game/murojaah'
import type { Simpanan } from '../game/simpanan'
import { HIASAN, SEMUA_HIASAN, TARGET_AYAT, hadiahMenunggu, sisaAyat, tawaran, type NamaHiasan } from '../game/taman'
import { Sentuh } from '../tokoh/Hiasan'
import { Hiasan } from '../tokoh/HiasanTaman'
import { Kebun } from '../tokoh/Kebun'
import { tempatHiasan } from '../tokoh/letak'
import { TokohAnak } from '../tokoh/Orang'
import { teman } from '../tokoh/teman'
import { Atas, Bintang } from './Atas'

type Props = {
  anak: Anak
  simpanan: Simpanan
  hari: Hari
  onPilih: (n: NamaHiasan) => void
  onMain: () => void
  onKembali: () => void
}

/** Taman milik anak. Tiap hari berlatih menambah satu hiasan yang dipilihnya sendiri. */
export function Taman({ anak, simpanan: { riwayat, taman, murojaah }, hari, onPilih, onMain, onKembali }: Props) {
  const [baru, setBaru] = useState<NamaHiasan>()
  const [sisi, setSisi] = useState({ kiri: false, kanan: false })
  const gulir = useRef<HTMLDivElement>(null)
  const menunggu = hadiahMenunggu(riwayat, taman)
  const sisa = sisaAyat(riwayat, taman, hari)
  const penuh = taman.length >= SEMUA_HIASAN.length
  const memilih = menunggu > 0 && !baru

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
  function pilih(n: NamaHiasan) {
    onPilih(n)
    setBaru(n)
    bunyikan('selesai')
  }

  const kata = baru
    ? `${HIASAN[baru]} sudah ada di tamanmu.${menunggu || sisa || penuh ? '' : ' Besok ada hadiah lagi.'}`
    : menunggu
      ? 'Ada hadiah! Pilih satu untuk tamanmu.'
      : penuh
        ? 'Masyaallah, tamanmu sudah lengkap.'
        : sisa
          ? `Tinggal ${sisa} ayat lagi, lalu buka hadiah.`
          : 'Hadiah hari ini sudah dibuka. Besok ada lagi.'

  return (
    <main className="taman">
      <Atas judul={`Taman ${anak.nama ? sebutAnak(anak) : 'kamu'}`} keterangan="Kembali" onKembali={onKembali}>
        <span className="isi-taman">{taman.length} dari {SEMUA_HIASAN.length} hiasan</span>
      </Atas>
      <div className="kebun-bingkai">
        <div className="kebun-gulir" ref={gulir} onScroll={saatGeser}>
          <Kebun hiasan={taman} teman={SURAH.filter((s) => murojaah[s.nomor]).map((s) => teman(s.nomor).siapa)} baru={baru} />
        </div>
        {sisi.kiri && <button type="button" className="geser kiri" onClick={() => geser(-1)} aria-label="Geser taman ke kiri"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg></button>}
        {sisi.kanan && <button type="button" className="geser kanan" onClick={() => geser(1)} aria-label="Geser taman ke kanan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>}
      </div>
      <div className="kendali padang">
        <Sentuh className="tokoh-anak"><TokohAnak anak={anak} raut={menunggu || baru ? 'senang' : 'biasa'} gaya={baru ? 'bersorak' : 'melambai'} /></Sentuh>
        <div className="ajakan">
          <p className="ucapan" aria-live="polite">{kata}</p>
          {!memilih && !baru && sisa > 0 && <Bintang jumlah={TARGET_AYAT} sudah={TARGET_AYAT - sisa} />}
          {memilih ? null : baru && menunggu ? (
            <button type="button" className="tombol utama" onClick={() => setBaru(undefined)}>Buka hadiah lagi</button>
          ) : (
            <button type="button" className="tombol utama" onClick={onMain}>{sisa > 0 ? 'Ayo berlatih' : 'Ke beranda'}</button>
          )}
        </div>
        {memilih && (
          <div className="pilih-hadiah">
            {tawaran(taman).map((n) => <button type="button" key={n} onClick={() => pilih(n)}><Hiasan siapa={n} /><strong>{HIASAN[n]}</strong></button>)}
          </div>
        )}
      </div>
    </main>
  )
}
