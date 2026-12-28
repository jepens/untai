import type { ReactNode } from 'react'
import { SURAH, cariSurah } from '../data/daftar'
import { sebutAnak, type Anak } from '../game/anak'
import { isiSarang } from '../game/latihan'
import { sebutHari, waktunya, type Hari } from '../game/murojaah'
import type { Simpanan } from '../game/simpanan'
import type { Surah } from '../game/susun'
import { Desa } from '../tokoh/Dunia'
import { BalonUdara, Bintang, Kupu, Layangan, Lebah, Pelangi, Sentuh, TepiPadang, Umbai } from '../tokoh/Hiasan'
import { Awan, Bulan, Halaman, Matahari } from '../tokoh/Langit'
import { Ayah, Bunda, TokohAnak } from '../tokoh/Orang'
import { Buku } from '../tokoh/Simbol'
import { teman } from '../tokoh/teman'
import { warnaDunia } from '../tokoh/warna'
import { Sarang } from './Sarang'

/** Nama surah tidak boleh terpotong di tanda hubungnya: "An-Nas" tetap sebaris. */
const Nama = ({ surah }: { surah: Surah }) => <span className="utuh">{surah.nama}</span>
import { malam } from '../waktu'

type Props = {
  anak: Anak
  /** Lebih dari satu anak di HP ini: namanya menjadi tombol untuk berganti. */
  bersaudara: boolean
  simpanan: Simpanan
  hari: Hari
  /** Hadiah yang belum dibuka. */
  hadiah: number
  /** Ada yang menunggu orang tua: waktunya membuat cadangan. */
  ingatkan: boolean
  onTaman: () => void
  onSurah: (nomor: number) => void
  onSetoran: (nomor: number) => void
  onAnak: () => void
  onOrtu: () => void
  onPanduan: () => void
}

export function Beranda({ anak, bersaudara, simpanan, hari, hadiah, ingatkan, onTaman, onSurah, onSetoran, onAnak, onOrtu, onPanduan }: Props) {
  const { kemajuan, murojaah, terakhir } = simpanan
  const isi = (nomor: number) => isiSarang(cariSurah(nomor)!, kemajuan[nomor] ?? {})
  const tempo = SURAH.filter((s) => waktunya(murojaah[s.nomor], hari))
  const siapSetor = SURAH.find((s) => isi(s.nomor) === 1 && !murojaah[s.nomor])
  const belumPenuh = SURAH.filter((s) => isi(s.nomor) < 1)
  const lanjut = belumPenuh.find((s) => s.nomor === terakhir?.surah) ?? belumPenuh[0]
  const sebut = (nomor: number) => teman(nomor).sebut

  const [ajakan, tombol, tuju]: [ReactNode, string?, (() => void)?] =
    tempo.length > 0
      ? [
          tempo.length === 1 ? <>{sebut(tempo[0].nomor)} kangen! Waktunya murojaah <Nama surah={tempo[0]} />.</> : `${tempo.length} teman kangen! Waktunya murojaah.`,
          `Murojaah ${tempo[0].nama}`,
          () => onSetoran(tempo[0].nomor),
        ]
      : siapSetor
        ? [<>Sarang {sebut(siapSetor.nomor)} sudah jadi! Setor <Nama surah={siapSetor} />, yuk.</>, 'Setor ke Ayah Bunda', () => onSetoran(siapSetor.nomor)]
        : lanjut
          ? isi(lanjut.nomor) > 0
            ? [`Sarang ${sebut(lanjut.nomor)} belum selesai. Anyam lagi, yuk!`, `Lanjut ${lanjut.nama}`, () => onSurah(lanjut.nomor)]
            : [`${sebut(lanjut.nomor)} belum punya sarang. Buatkan, yuk!`, `Mulai ${lanjut.nama}`, () => onSurah(lanjut.nomor)]
          : ['Masyaallah, semua teman sudah punya sarang.']

  const gelap = malam()
  return (
    <main className={gelap ? 'beranda malam' : 'beranda'}>
      <Desa />
      <header className="papan">
        <h1>
          {bersaudara ? (
            <button type="button" className="ganti-anak" onClick={onAnak} aria-label={`${sebutAnak(anak)}, ganti anak`}>
              <TokohAnak anak={anak} kepala />
              <span>{sebutAnak(anak)}</span>
              <svg className="panah" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          ) : (
            anak.nama ? <span className="nama-anak">Hai, {anak.nama}!</span> : 'Untai'
          )}
        </h1>
        {/* Dua tombol ini hanya di HP mendatar, karena langit, buku, dan balon udaranya tidak muat */}
        <button type="button" className="tombol-ortu ke-panduan-kecil" onClick={onPanduan}>Panduan</button>
        <button type="button" className={hadiah ? 'tombol-ortu ke-taman-kecil ada' : 'tombol-ortu ke-taman-kecil'} onClick={onTaman}>{hadiah ? 'Hadiah!' : 'Taman'}</button>
        <button type="button" className={ingatkan ? 'tombol-ortu ingat' : 'tombol-ortu'} onClick={onOrtu}>Ayah Bunda{ingatkan && <span className="tersembunyi">, waktunya membuat cadangan</span>}</button>
      </header>
      <div className="langit">
        {gelap ? <Bintang /> : <Pelangi />}
        <Sentuh className="surya">{gelap ? <Bulan /> : <Matahari />}</Sentuh>
        <Sentuh className="awan-1"><Awan berwajah /></Sentuh>
        {!gelap && <Sentuh className="layangan"><Layangan /></Sentuh>}
        <button type="button" className="ke-panduan" onClick={onPanduan}><Buku /><strong>Panduan</strong></button>
        <button type="button" className={hadiah ? 'balon-udara ke-taman ada' : 'balon-udara ke-taman'} onClick={onTaman}>
          <BalonUdara siapa={teman((lanjut ?? SURAH[0]).nomor).siapa} />
          <strong>{hadiah ? 'Hadiah!' : 'Taman'}</strong>
        </button>
      </div>

      <ul className="dahan" aria-label="Daftar surah">
        {SURAH.map((s, i) => {
          const h = murojaah[s.nomor]
          const kangen = waktunya(h, hari)
          const persen = Math.floor(isi(s.nomor) * 100)
          return (
            <li key={s.nomor} style={warnaDunia(teman(s.nomor).siapa)}>
              <Umbai ke={i} hantaran={!h} />
              <button type="button" className={kangen ? 'kangen' : undefined} onClick={() => onSurah(s.nomor)}>
                <Sarang surah={s.nomor} isi={isi(s.nomor)} dihuni={!!h} raut={kangen ? 'bingung' : undefined} />
                <span className="papan-nama">
                  <strong>{s.nama}</strong>
                  <span className={kangen ? 'label tempo' : 'label'}>{h ? (kangen ? 'Murojaah' : sebutHari(h.jatuhTempo, hari)) : `${s.ayat.length} ayat`}</span>
                </span>
                <span className="tersembunyi">, sarang {sebut(s.nomor)}, latihan {persen} persen{h ? ', sudah disetor' : ''}</span>
              </button>
            </li>
          )
        })}
        <li className="serangga" aria-hidden="true"><Sentuh className="terbang s-a"><Kupu warna="#9c88dd" /></Sentuh><Sentuh className="terbang s-b"><Lebah /></Sentuh><Sentuh className="terbang s-c"><Kupu warna="#f58634" /></Sentuh></li>
      </ul>

      <div className="pemandangan" aria-hidden="true">
        <Halaman className="halaman" />
        <div className="warga"><Sentuh><Ayah /></Sentuh><Sentuh><Bunda gaya="melambai" /></Sentuh></div>
      </div>

      <div className="kendali padang">
        <TepiPadang />
        <Sentuh className="tokoh-anak"><TokohAnak anak={anak} raut={tuju ? 'biasa' : 'senang'} gaya={tuju ? 'melambai' : 'bersorak'} /></Sentuh>
        <div className="ajakan">
          <p className="ucapan">{ajakan}</p>
          {tuju && <button type="button" className="tombol utama" onClick={tuju}>{tombol}</button>}
        </div>
      </div>
    </main>
  )
}
