import { SEBUT_RUPA, SEMUA_RUPA, type Anak, type Rupa } from '../game/anak'
import { BalonUdara, Kupu, Layangan, Pelangi, Sentuh } from '../tokoh/Hiasan'
import { Awan, Halaman, Matahari } from '../tokoh/Langit'
import { TokohAnak } from '../tokoh/Orang'

/** Layar pertama: anak memilih tokohnya sendiri. Sekali ketuk, tanpa mengetik. */
export function Kenalan({ anak, onPilih }: { anak: Anak; onPilih: (rupa: Rupa) => void }) {
  return (
    <main className="kenalan">
      <div className="langit" aria-hidden="true">
        <Pelangi />
        <Sentuh className="surya"><Matahari /></Sentuh>
        <Sentuh className="awan-1"><Awan berwajah /></Sentuh>
        <Sentuh className="layangan"><Layangan /></Sentuh>
      </div>
      <h1>Assalamualaikum{anak.nama && `, ${anak.nama}`}!</h1>
      <p>Pilih tokohmu, lalu kita buat sarang untuk teman-teman.</p>
      <div className="hiburan" aria-hidden="true">
        <Sentuh className="terbang h-kupu"><Kupu /></Sentuh>
        <Sentuh className="balon-udara"><BalonUdara siapa="kelinci" /></Sentuh>
        <Sentuh className="balon-udara kedua"><BalonUdara siapa="kucing" /></Sentuh>
        <Sentuh className="terbang h-kupu kedua"><Kupu warna="#9c88dd" /></Sentuh>
      </div>
      <div className="pilih-rupa">
        {SEMUA_RUPA.map((r) => (
          <button type="button" key={r} onClick={() => onPilih(r)}>
            <TokohAnak anak={{ ...anak, rupa: r }} gaya="melambai" raut="senang" />
            <strong>{SEBUT_RUPA[r]}</strong>
          </button>
        ))}
      </div>
      <Halaman className="halaman" masjid={false} />
    </main>
  )
}
