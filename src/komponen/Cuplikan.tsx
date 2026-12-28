import type { ReactNode } from 'react'
import { cariSurah } from '../data/daftar'
import type { Anak } from '../game/anak'
import { teksAyat, type Ayat } from '../game/susun'
import { Benda } from '../tokoh/Benda'
import { Hewan } from '../tokoh/Hewan'
import { Bunda, TokohAnak } from '../tokoh/Orang'
import { Telunjuk } from '../tokoh/Simbol'
import type { Raut } from '../tokoh/Wajah'
import { teman } from '../tokoh/teman'
import { warnaDunia } from '../tokoh/warna'
import { Untaian, type Keadaan } from './Untaian'

/**
 * Gambar di halaman Panduan: potongan layar yang dirakit dari komponen dan gaya aslinya, jadi selalu sama dengan yang dilihat anak.
 * Tidak ada yang bisa ditekan. Teks ayatnya diambil dari data surah, tidak ada yang diketik di sini.
 * Tangannya selalu menunjuk pilihan terakhir dari bawah, supaya tidak menutupi kata mana pun walaupun barisnya berganti.
 */
const SURAH = cariSurah(114)!
const { siapa } = teman(SURAH.nomor)
const [a1, a2, a3, a4, a5, a6] = SURAH.ayat
const kata = (a: Ayat, i: number) => a.kata[i].teks

function Cuplikan({ sebut, children }: { sebut: string; children: ReactNode }) {
  return <div className="cuplikan" role="img" aria-label={sebut} style={warnaDunia(siapa)}>{children}</div>
}

type PropsLayar = { ayat: Ayat; keadaan?: (i: number) => Keadaan; samar?: boolean; raut?: Raut; ucapan: string }
const LayarAtas = ({ ayat, keadaan = () => 'terisi', samar, raut, ucapan }: PropsLayar) => (
  <div className="c-langit">
    <Untaian kata={ayat.kata} keadaan={keadaan} samar={samar} />
    <div className="sapa"><span className="teman"><Hewan siapa={siapa} raut={raut} /></span><p className="ucapan">{ucapan}</p></div>
  </div>
)
const Pilihan = ({ isi, kartu = false }: { isi: string[]; kartu?: boolean }) => (
  <div className="c-tanah ditunjuk">
    <div className={kartu ? 'kartu-baris' : 'keping-baris'} lang="ar" dir="rtl">
      {isi.map((t, i) => <span key={t} className="keping">{t}{i === isi.length - 1 && <Telunjuk />}</span>)}
    </div>
  </div>
)

export const GambarTirukan = ({ anak }: { anak: Anak }) => (
  <Cuplikan sebut="Satu ayat tampil utuh. Anak menyimak dulu, lalu giliran anak menirukan.">
    <LayarAtas ayat={a1} raut="simak" ucapan="Simak dulu" />
    <div className="c-tanah c-giliran">
      <span><Benda siapa="tirukan" />Dengar</span>
      <svg className="c-lalu" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
      <span><TokohAnak anak={anak} kepala raut="senang" />Tirukan</span>
    </div>
  </Cuplikan>
)
export const GambarLengkapi = () => (
  <Cuplikan sebut="Dua kata hilang dari ayat. Tangan mengetuk kata yang tepat di antara empat pilihan.">
    <LayarAtas ayat={a1} keadaan={(i) => (i === 1 ? 'aktif' : i === 2 ? 'kosong' : 'terisi')} ucapan="Kata apa yang hilang?" />
    <Pilihan isi={[kata(a5, 2), kata(a1, 2), kata(a6, 1), kata(a1, 1)]} />
  </Cuplikan>
)
export const GambarSusun = () => (
  <Cuplikan sebut="Kata pertama sudah terpasang, kata lainnya masih samar. Tangan mengetuk kata kedua.">
    <LayarAtas ayat={a1} samar keadaan={(i) => (i === 0 ? 'terisi' : i === 1 ? 'aktif' : 'kosong')} ucapan="Ketuk kata berikutnya" />
    <Pilihan isi={[kata(a1, 3), kata(a1, 2), kata(a1, 1)]} />
  </Cuplikan>
)
export const GambarSambung = () => (
  <Cuplikan sebut="Ayat pertama tampil. Tangan mengetuk ayat kedua di antara tiga pilihan.">
    <LayarAtas ayat={a1} ucapan="Ayat apa sesudah ini?" />
    <Pilihan kartu isi={[teksAyat(a4), teksAyat(a3), teksAyat(a2)]} />
  </Cuplikan>
)
export const GambarBantuan = () => (
  <Cuplikan sebut="Kata yang benar menyala kuning. Di bawahnya ada tombol Bantu aku.">
    <div className="c-tanah ditunjuk">
      <div className="keping-baris" lang="ar" dir="rtl"><span className="keping">{kata(a1, 3)}</span><span className="keping petunjuk">{kata(a1, 1)}</span><span className="keping">{kata(a1, 2)}</span></div>
      <span className="tombol">Bantu aku<Telunjuk /></span>
    </div>
  </Cuplikan>
)
export const GambarSetor = ({ anak }: { anak: Anak }) => (
  <Cuplikan sebut="Anak membaca hafalannya di depan Bunda. Di layar ada tombol Perlu diulang dan Lancar.">
    <div className="c-langit c-berdua"><TokohAnak anak={anak} gaya="melambai" raut="senang" /><Bunda raut="simak" /></div>
    <div className="c-tanah ditunjuk"><p>Bagaimana bacaannya?</p><div className="c-tombol"><span className="tombol">Perlu diulang</span><span className="tombol utama">Lancar<Telunjuk /></span></div></div>
  </Cuplikan>
)
export const GambarMulai = ({ anak }: { anak: Anak }) => (
  <div className="cuplikan" role="img" aria-label="Bagian bawah beranda: anak mengajak bermain, dan tangan mengetuk tombol kuning.">
    <div className="c-tanah c-padang ditunjuk"><TokohAnak anak={anak} gaya="melambai" /><div><p className="ucapan">{teman(SURAH.nomor).sebut} belum punya sarang. Buatkan, yuk!</p><span className="tombol utama">Mulai {SURAH.nama}<Telunjuk /></span></div></div>
  </div>
)
