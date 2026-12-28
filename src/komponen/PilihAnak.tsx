import { sebutAnak, type Keluarga } from '../game/anak'
import { Hewan } from '../tokoh/Hewan'
import { Kupu, Layangan, Pelangi, Sentuh } from '../tokoh/Hiasan'
import { Awan, Halaman, Matahari } from '../tokoh/Langit'
import { TokohAnak } from '../tokoh/Orang'

type Props = {
  keluarga: Keluarga
  /** Anak yang murojaahnya jatuh hari ini. */
  ditunggu: number[]
  onPilih: (id: number) => void
}

/** Anak memilih tokohnya dari warna dan rupa, tanpa perlu membaca. */
export function PilihAnak({ keluarga, ditunggu, onPilih }: Props) {
  return (
    <main className="pilih-anak">
      <div className="langit" aria-hidden="true">
        <Pelangi />
        <Sentuh className="surya"><Matahari /></Sentuh>
        <Sentuh className="awan-1"><Awan berwajah /></Sentuh>
        <Sentuh className="layangan"><Layangan /></Sentuh>
      </div>
      <h1>Siapa yang bermain?</h1>
      <ul>
        {keluarga.daftar.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => onPilih(a.id)}>
              <TokohAnak anak={a} gaya={ditunggu.includes(a.id) ? 'melambai' : 'berdiri'} />
              <strong>{sebutAnak(a)}</strong>
              {ditunggu.includes(a.id) && <span className="label tempo">Murojaah</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="intip" aria-hidden="true">
        <Sentuh className="i-1"><Hewan siapa="jerapah" raut="senang" /></Sentuh><Sentuh className="i-2"><Hewan siapa="panda" /></Sentuh>
        <Sentuh className="terbang i-kupu"><Kupu /></Sentuh>
        <Halaman className="halaman" />
      </div>
    </main>
  )
}
