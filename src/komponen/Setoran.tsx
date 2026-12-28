import { useState } from 'react'
import { catatSetoran, sebutHari, tanggalPanjang, type Hafalan, type Hari } from '../game/murojaah'
import type { Anak } from '../game/anak'
import { bunyikan } from '../game/efek'
import type { Surah } from '../game/susun'
import { Dunia, Motif } from '../tokoh/Dunia'
import { Hewan } from '../tokoh/Hewan'
import { Sentuh } from '../tokoh/Hiasan'
import { Bunda, TokohAnak } from '../tokoh/Orang'
import { teman } from '../tokoh/teman'
import { DUNIA, warnaDunia } from '../tokoh/warna'
import { AjakanHadiah, type Hadiah } from './AjakanHadiah'
import { Atas } from './Atas'
import { ManikJatuh } from './ManikJatuh'
import { SurahUtuh } from './SurahUtuh'

type Props = {
  surah: Surah
  hafalan: Hafalan | undefined
  hari: Hari
  anak: Anak
  /** Penilaian surah ini yang sudah tercatat hari ini. */
  nilaiTadi: boolean | undefined
  hadiah: Hadiah
  onCatat: (h: Hafalan | undefined, lancar: boolean | undefined) => void
  onLatihan: () => void
  onKembali: () => void
}

/** Anak membaca, orang tua menyimak dan menilai. Aplikasi hanya mencatat jadwalnya. */
export function Setoran({ surah, hafalan, hari, anak, nilaiTadi, hadiah, onCatat, onLatihan, onKembali }: Props) {
  const { siapa } = teman(surah.nomor)
  const [nilai, setNilai] = useState<{ lancar: boolean; sebelum: Hafalan | undefined; tadi: boolean | undefined } | null>(null)

  function catat(lancar: boolean) {
    setNilai({ lancar, sebelum: hafalan, tadi: nilaiTadi })
    onCatat(catatSetoran(hafalan, lancar, hari), lancar)
    if (!lancar) return
    bunyikan('selesai')
    bunyikan(siapa, 0.95)
  }

  if (nilai)
    return (
      <main className="setoran-hasil berdunia" style={warnaDunia(siapa)}>
        <Dunia siapa={siapa} />
        <div className="pentas">
          <Sentuh className="orangnya"><TokohAnak anak={anak} raut={nilai.lancar ? 'senang' : 'biasa'} gaya={nilai.lancar ? 'bersorak' : 'berdiri'} /></Sentuh>
          {nilai.lancar ? <Sentuh className="hewannya" bunyi={siapa}><Hewan siapa={siapa} raut="senang" /></Sentuh> : <Sentuh className="orangnya"><Bunda gaya="melambai" /></Sentuh>}
          {nilai.lancar && <ManikJatuh />}
        </div>
        <h1>{nilai.lancar ? `Alhamdulillah, ${surah.nama} lancar` : 'Tidak apa-apa, kita ulangi lagi'}</h1>
        <p>
          {hafalan
            ? `Murojaah berikutnya ${sebutHari(hafalan.jatuhTempo, hari)}, ${tanggalPanjang(hafalan.jatuhTempo)}.`
            : 'Latihan dulu sebentar, lalu setor lagi saat sudah siap.'}
        </p>
        <AjakanHadiah {...hadiah} />
        <div className="aksi">
          {nilai.lancar ? (
            <button type="button" className="tombol utama" onClick={onKembali}>Selesai</button>
          ) : (
            <button type="button" className="tombol utama" onClick={onLatihan}>Latihan {surah.nama}</button>
          )}
          <button type="button" className="tombol" onClick={() => { onCatat(nilai.sebelum, nilai.tadi); setNilai(null) }}>Batalkan penilaian</button>
        </div>
      </main>
    )

  return (
    <main className="setoran berdunia" data-tepi={DUNIA[siapa].tepi} style={warnaDunia(siapa)}>
      <Atas judul={`Setor ${surah.nama}`} keterangan="Kembali" onKembali={onKembali} />
      <div className="setoran-isi">
        <div className="sapa ortu-sapa">
          <Bunda />
          <p><strong>Untuk Ayah Bunda:</strong> pegang HP-nya, lalu simak anak membaca {surah.nama} tanpa melihat layar.</p>
        </div>
        <SurahUtuh surah={surah} />
      </div>
      <div className="kendali">
        <Motif siapa={siapa} />
        <p className="keterangan">Bagaimana bacaannya?</p>
        <div className="pasangan rata">
          <button type="button" className="tombol" onClick={() => catat(false)}>Perlu diulang</button>
          <button type="button" className="tombol utama" onClick={() => catat(true)}>Lancar</button>
        </div>
      </div>
    </main>
  )
}
