import { NAMA, URUTAN, bagian, type Latihan } from '../game/latihan'
import type { Anak } from '../game/anak'
import type { Surah } from '../game/susun'
import type { Catatan } from '../layar'
import { Dunia } from '../tokoh/Dunia'
import { Hewan } from '../tokoh/Hewan'
import { Sentuh } from '../tokoh/Hiasan'
import { TokohAnak } from '../tokoh/Orang'
import { teman } from '../tokoh/teman'
import { warnaDunia } from '../tokoh/warna'
import { AjakanHadiah, type Hadiah } from './AjakanHadiah'
import { ManikJatuh } from './ManikJatuh'
import { SurahUtuh } from './SurahUtuh'

type Props = {
  anak: Anak
  surah: Surah
  latihan: Latihan
  catatan: Catatan[]
  hadiah: Hadiah
  onLatihan: (l: Latihan) => void
  onSetoran: () => void
  onKembali: () => void
}

export function Selesai({ anak, surah, latihan, catatan, hadiah, onLatihan, onSetoran, onKembali }: Props) {
  const { siapa } = teman(surah.nomor)
  const awal = catatan[0].ayat
  const akhir = catatan[catatan.length - 1].ayat
  const penuh = catatan.length === bagian(surah, latihan).length
  const nama = penuh ? surah.nama : awal === akhir ? `Ayat ${awal}` : `Ayat ${awal} sampai ${akhir}`
  const sendiri = catatan.filter((c) => c.hasil === 'mandiri').length
  const berikut = URUTAN[URUTAN.indexOf(latihan) + 1]
  return (
    <main className="selesai berdunia" style={warnaDunia(siapa)}>
      <Dunia siapa={siapa} />
      <div className="pentas">
        <Sentuh className="orangnya"><TokohAnak anak={anak} raut="senang" gaya="bersorak" /></Sentuh>
        <Sentuh className="hewannya" bunyi={siapa}><Hewan siapa={siapa} raut="senang" /></Sentuh>
        <ManikJatuh />
      </div>
      <h1>{nama} {NAMA[latihan].jadi}</h1>
      {latihan !== 'tirukan' && <p>{sendiri} dari {catatan.length} ayat tanpa bantuan.</p>}

      <AjakanHadiah {...hadiah} />
      <div className="aksi">
        {berikut ? (
          <button type="button" className="tombol utama" onClick={() => onLatihan(berikut)}>Lanjut: {NAMA[berikut].judul}</button>
        ) : (
          <button type="button" className="tombol utama" onClick={onSetoran}>Setor ke Ayah Bunda</button>
        )}
        <button type="button" className="tombol" onClick={() => onLatihan(latihan)}>Ulangi</button>
        <button type="button" className="tombol" onClick={onKembali}>Daftar ayat</button>
      </div>

      <SurahUtuh surah={surah} />

      {latihan !== 'tirukan' && (
        <details className="catatan">
          <summary>Catatan untuk Ayah Bunda</summary>
          <table>
            <thead><tr><th>Ayat</th><th>Salah ketuk</th><th>Bantuan</th><th>Waktu</th></tr></thead>
            <tbody>
              {catatan.map((c) => <tr key={c.ayat}><td>{c.ayat}</td><td>{c.salah}</td><td>{c.bantuan}</td><td>{c.detik} detik</td></tr>)}
            </tbody>
          </table>
        </details>
      )}
    </main>
  )
}
