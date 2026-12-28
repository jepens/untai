import { useEffect, useRef, useState } from 'react'
import { useSuara } from '../game/suara'
import type { Surah } from '../game/susun'
import type { Catatan } from '../layar'
import { Dunia, Motif } from '../tokoh/Dunia'
import { Hewan } from '../tokoh/Hewan'
import { Sentuh } from '../tokoh/Hiasan'
import { teman } from '../tokoh/teman'
import { DUNIA, warnaDunia } from '../tokoh/warna'
import { Atas } from './Atas'
import { Untaian } from './Untaian'
import { useMuat } from './useMuat'

type Props = {
  surah: Surah
  dari: number
  onAyatJadi: (c: Catatan) => void
  onSelesai: () => void
  onKembali: () => void
}

/** Dengar satu ayat, tirukan, lalu lanjut. Suara anak tidak direkam. */
export function Tirukan({ surah, dari, onAyatJadi, onSelesai, onKembali }: Props) {
  const [urut, setUrut] = useState(dari)
  const mulai = useRef(0)
  const { status, putar, henti } = useSuara()
  const ayat = surah.ayat[urut]
  const terakhir = urut === surah.ayat.length - 1
  const bersuara = status === 'main' || status === 'memuat'
  const wadah = useMuat(String(urut))
  const { siapa } = teman(surah.nomor)

  useEffect(() => {
    mulai.current = Date.now()
    putar(surah.nomor, surah.ayat[dari].nomor)
  }, [surah, dari, putar])

  function lanjut() {
    henti()
    onAyatJadi({ ayat: ayat.nomor, hasil: 'mandiri', salah: 0, bantuan: 0, detik: Math.round((Date.now() - mulai.current) / 1000) })
    if (terakhir) return onSelesai()
    setUrut(urut + 1)
    mulai.current = Date.now()
    putar(surah.nomor, surah.ayat[urut + 1].nomor)
  }

  return (
    <main className={bersuara ? 'main berdunia hening' : 'main berdunia'} data-tepi={DUNIA[siapa].tepi} style={warnaDunia(siapa)} ref={wadah}>
      <Dunia siapa={siapa} />
      <Atas judul={`${surah.nama} ayat ${ayat.nomor} dari ${surah.ayat.length}`} keterangan="Kembali ke daftar ayat" onKembali={onKembali} langkah={{ jumlah: surah.ayat.length, sudah: urut }} />
      <section className="panggung">
        <Untaian key={urut} kata={ayat.kata} keadaan={() => 'terisi'} />
        <div className="sapa">
          <Sentuh className="teman" bunyi={siapa}><Hewan siapa={siapa} raut={bersuara ? 'simak' : 'biasa'} /></Sentuh>
          <p className="arti">{ayat.arti}</p>
        </div>
      </section>
      <section className="keranjang">
        <Motif siapa={siapa} />
        <div className="aksi">
          <p className="puji" aria-live="polite">
            {status === 'gagal'
              ? 'Suara belum bisa diputar. Minta Ayah Bunda membacakannya.'
              : bersuara ? 'Simak dulu' : 'Giliranmu, tirukan bacaannya'}
          </p>
          <button type="button" className="tombol" onClick={() => (bersuara ? henti() : putar(surah.nomor, ayat.nomor))}>
            {bersuara ? 'Berhenti' : 'Dengar lagi'}
          </button>
          <button type="button" className="tombol utama" disabled={bersuara} onClick={lanjut}>
            {terakhir ? 'Selesai' : 'Ayat berikutnya'}
          </button>
        </div>
      </section>
    </main>
  )
}
