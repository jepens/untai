import { SEBUT_RUPA, SEMUA_RUPA, type Anak, type Rupa } from '../game/anak'
import { BalonUdara, Kupu, Layangan, Pelangi, Sentuh } from '../tokoh/Hiasan'
import { Awan, Halaman, Matahari } from '../tokoh/Langit'
import { TokohAnak } from '../tokoh/Orang'
import { Buku } from '../tokoh/Simbol'

/** Layar pertama: anak memilih tokohnya sendiri. Sekali ketuk, tanpa mengetik. */
export function Kenalan({ anak, onPilih, onPanduan }: { anak: Anak; onPilih: (rupa: Rupa) => void; onPanduan: () => void }) {
  return (
    <main className="kenalan">
      <button type="button" className="tombol-ortu ke-panduan-kecil" onClick={onPanduan}>Panduan</button>
      <div className="langit">
        <Pelangi />
        <Sentuh className="surya"><Matahari /></Sentuh>
        <Sentuh className="awan-1"><Awan berwajah /></Sentuh>
        <Sentuh className="layangan"><Layangan /></Sentuh>
        <button type="button" className="ke-panduan" onClick={onPanduan}><Buku /><strong>Panduan</strong></button>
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
