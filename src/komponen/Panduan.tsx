import { useEffect, useRef, useState, type ReactNode } from 'react'
import fotoTaman from '../gambar/taman.webp'
import { MAKS_ANAK, type Anak } from '../game/anak'
import { JEDA } from '../game/murojaah'
import { UKURAN_SUARA } from '../game/suara'
import { BATAS_SALAH } from '../game/susun'
import { TARGET_AYAT } from '../game/taman'
import { Benda } from '../tokoh/Benda'
import { Hewan } from '../tokoh/Hewan'
import { BalonUdara } from '../tokoh/Hiasan'
import { Kado } from '../tokoh/HiasanTaman'
import { Halaman, Matahari } from '../tokoh/Langit'
import { Bunda, TokohAnak } from '../tokoh/Orang'
import { Buku, Ponsel, Simbol, Tanya, Telunjuk } from '../tokoh/Simbol'
import { teman } from '../tokoh/teman'
import { warnaDunia } from '../tokoh/warna'
import { Atas } from './Atas'
import { GambarBantuan, GambarLengkapi, GambarMulai, GambarSambung, GambarSetor, GambarSusun, GambarTirukan } from './Cuplikan'
import { PasangIkon } from './PasangIkon'
import { Sarang } from './Sarang'

/** Nama tombol atau bagian di aplikasi. uji/panduan.mjs memastikan semuanya benar-benar ada. */
const N = ({ children }: { children: string }) => <b className="nama-tombol">{children}</b>

const CONTOH = 114
const DAFTAR_ISI: { id: string; nama: string; gambar: ReactNode }[] = [
  { id: 'arti', nama: 'Arti gambar', gambar: <Sarang surah={CONTOH} isi={1} dihuni={false} /> },
  { id: 'permainan', nama: 'Permainan', gambar: <Benda siapa="sambung" /> },
  { id: 'setor', nama: 'Setor', gambar: <Bunda gaya="melambai" /> },
  { id: 'hadiah', nama: 'Hadiah', gambar: <Kado /> },
  { id: 'siapkan', nama: 'Siapkan HP', gambar: <Ponsel /> },
  { id: 'masalah', nama: 'Ada masalah', gambar: <Tanya /> },
]
function gulir(tujuan: HTMLElement) {
  tujuan.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  tujuan.focus({ preventScroll: true })
}
const Bagian = ({ id, judul, children }: { id: string; judul: string; children: ReactNode }) => (
  <section id={`panduan-${id}`} tabIndex={-1} aria-labelledby={`judul-${id}`}><h2 id={`judul-${id}`}>{judul}</h2>{children}</section>
)

const Permainan = ({ siapa, judul, gambar, children }: { siapa: 'tirukan' | 'lengkapi' | 'susun' | 'sambung'; judul: string; gambar: ReactNode; children: ReactNode }) => (
  <article>
    <h3><span className="lencana" style={warnaDunia(teman(CONTOH).siapa)}><Benda siapa={siapa} /></span>{judul}</h3>
    {gambar}
    <p>{children}</p>
  </article>
)
const Benang = ({ hasil, children }: { hasil: string; children: ReactNode }) => (
  <li><span className={`benang ${hasil}`} style={warnaDunia(teman(CONTOH).siapa)} aria-hidden="true"><span className="manik-baris"><i /><i /><i /></span></span><span>{children}</span></li>
)

type Props = {
  anak: Anak
  onOrtu: () => void
  onMain: () => void
  /** Kosong: panduan tampil sendiri saat aplikasi dibuka, jadi tombol mulainya selalu terlihat. */
  onKembali?: () => void
}

/** Panduan bergambar untuk orang tua. Angkanya diambil dari aturan permainan, supaya tidak pernah berbeda. */
export function Panduan({ anak: aktif, onOrtu, onMain, onKembali }: Props) {
  // Dibuka dari layar pertama, anaknya belum memilih tokoh.
  const anak: Anak = { ...aktif, rupa: aktif.rupa ?? 'putri' }
  const isi = useRef<HTMLElement>(null)
  /** Daftar isinya sudah tergulir ke atas, jadi perlu jalan pintas untuk kembali ke sana. */
  const [jauh, setJauh] = useState(false)
  useEffect(() => {
    const pengamat = new IntersectionObserver(([e]) => setJauh(!e.isIntersecting))
    pengamat.observe(isi.current!)
    return () => pengamat.disconnect()
  }, [])
  return (
    <main className={`ortu panduan${onKembali ? '' : ' pembuka'}`}>
      <Atas judul="Panduan" keterangan="Kembali" onKembali={onKembali} />
      {jauh && <button type="button" className="ke-daftar-isi" onClick={() => gulir(isi.current!)}>Daftar isi</button>}
      <Matahari className="surya" />
      <div className="pentas keluarga"><Halaman className="halaman" masjid={false} /><Bunda gaya="melambai" /><span className="buku"><Buku /></span><TokohAnak anak={anak} raut="senang" /></div>
      {!onKembali && <p className="salam-panduan"><strong>Ayah Bunda, kenali Untai sebentar sebelum anak mulai bermain.</strong> Sudah pernah membaca? Langsung ketuk Mulai bermain.</p>}

      <nav className="isi-panduan" ref={isi} tabIndex={-1} aria-label="Isi panduan">
        {DAFTAR_ISI.map(({ id, nama, gambar }) => <button type="button" key={id} onClick={() => gulir(document.getElementById(`panduan-${id}`)!)}>{gambar}{nama}</button>)}
      </nav>

      <Bagian id="cara" judul="Cara kerjanya">
        <ol className="alur-belajar">
          <li><Sarang surah={CONTOH} isi={0.3} dihuni={false} /><div><h3>Anak berlatih</h3><p>Tiap surah punya empat permainan. Makin banyak yang selesai, makin penuh sarangnya.</p></div></li>
          <li><span className="berdua"><TokohAnak anak={anak} raut="senang" /><Bunda /></span><div><h3>Anak menyetor hafalan</h3><p>Anak membaca, Ayah Bunda menyimak, lalu menilai bacaannya.</p></div></li>
          <li><span className="bertanda"><Sarang surah={CONTOH} isi={1} dihuni raut="bingung" /><span className="label tempo">Murojaah</span></span><div><h3>Hafalan diulang</h3><p>Temannya kangen kalau sudah waktunya murojaah, supaya hafalan tidak hilang.</p></div></li>
          <li><Kado /><div><h3>Anak dapat hadiah</h3><p>Sehari satu hiasan, dipilih sendiri untuk tamannya.</p></div></li>
        </ol>
        <h3>Bingung mulai dari mana?</h3>
        <GambarMulai anak={anak} />
        <p>Ketuk saja tombol kuning di beranda. Untai sudah memilihkan langkah berikutnya.</p>
      </Bagian>

      <Bagian id="arti" judul="Arti gambar">
        <p>Di beranda, satu sarang adalah satu surah.</p>
        <ul className="arti-gambar">
          <li><Sarang surah={CONTOH} isi={0} dihuni={false} /><span><strong>Temannya tidur.</strong> Surah ini belum dilatih.</span></li>
          <li><Sarang surah={CONTOH} isi={0.3} dihuni={false} /><span><strong>Sarang terisi sebagian.</strong> Surah ini sedang dilatih.</span></li>
          <li><Sarang surah={CONTOH} isi={1} dihuni={false} /><span><strong>Sarang penuh.</strong> Semua permainannya selesai, siap disetor.</span></li>
          <li><Sarang surah={CONTOH} isi={1} dihuni /><span><strong>Ada burung di sarang.</strong> Surah ini sudah disetor.</span></li>
          <li><span className="bertanda"><Sarang surah={CONTOH} isi={1} dihuni raut="bingung" /><span className="label tempo">Murojaah</span></span><span><strong>Ada label merah.</strong> Waktunya surah ini diulang.</span></li>
        </ul>
        <p>Di dalam surah, satu baris adalah satu ayat, dan satu manik adalah satu kata.</p>
        <ul className="arti-gambar arti-manik">
          <Benang hasil="belum"><strong>Pucat:</strong> belum dimainkan.</Benang>
          <Benang hasil="dibantu"><strong>Putih:</strong> selesai dengan bantuan.</Benang>
          <Benang hasil="mandiri"><strong>Kuning:</strong> selesai sendiri.</Benang>
        </ul>
      </Bagian>

      <Bagian id="permainan" judul="Empat permainan">
        <p>Urutannya dari yang paling mudah, tetapi anak boleh mulai dari mana saja.</p>
        <Permainan siapa="tirukan" judul="Tirukan" gambar={<GambarTirukan anak={anak} />}>
          Anak mendengarkan satu ayat sampai selesai, lalu menirukannya. Suara anak tidak direkam.
        </Permainan>
        <Permainan siapa="lengkapi" judul="Lengkapi" gambar={<GambarLengkapi />}>
          Beberapa kata hilang dari ayatnya. Anak mengetuk kata yang tepat.
        </Permainan>
        <Permainan siapa="susun" judul="Susun" gambar={<GambarSusun />}>
          Anak mengetuk kata satu per satu, mulai dari kanan. Di <N>Lihat bayangan</N>, jawabannya tampak samar. Di <N>Dari hafalan</N>, tidak ada bayangan dan ada dua kata pengecoh.
        </Permainan>
        <Permainan siapa="sambung" judul="Sambung" gambar={<GambarSambung />}>
          Satu ayat tampil, lalu anak memilih ayat sesudahnya.
        </Permainan>
        <article>
          <h3>Kalau anak salah atau lupa</h3>
          <GambarBantuan />
          <p>Kata yang salah tidak akan masuk ke ayat. Setelah salah {BATAS_SALAH} kali di kata yang sama, jawabannya menyala kuning. Anak juga boleh mengetuk <N>Bantu aku</N>.</p>
        </article>
      </Bagian>

      <Bagian id="setor" judul="Setor dan murojaah">
        <GambarSetor anak={anak} />
        <ol>
          <li>Buka surahnya, lalu ketuk <N>Setor</N>.</li>
          <li>Pegang HP-nya, dan simak anak membaca tanpa melihat layar.</li>
          <li>Ketuk <N>Lancar</N> atau <N>Perlu diulang</N>.</li>
        </ol>
        <p>Setor boleh kapan saja, tidak harus menunggu semua permainan selesai.</p>
        <h3>Kalau lancar</h3>
        <ol className="jarak">{JEDA.map((n) => <li key={n}><strong>{n}</strong> hari</li>)}</ol>
        <p>Murojaah pertama besok. Selama tetap lancar, jaraknya makin jauh seperti di atas.</p>
        <h3>Kalau perlu diulang</h3>
        <p>Tidak apa-apa. Surah yang sudah punya jadwal diulang lagi besok. Surah baru dilatih dulu, lalu disetor lagi saat siap.</p>
        <p>Salah menekan? Ketuk <N>Batalkan penilaian</N> di layar sesudahnya.</p>
      </Bagian>

      <Bagian id="hadiah" judul="Taman hadiah">
        <img className="foto" src={fotoTaman} width="840" height="580" loading="lazy" alt="Taman berbentuk pulau dengan masjid, kolam, hewan, dan banyak hiasan." />
        <p>Hadiah terbuka setelah anak menyelesaikan {TARGET_AYAT} ayat atau menyetor satu surah, paling banyak satu setiap hari. Hadiah yang belum dibuka tidak hangus.</p>
        <div className="ke-balon">
          <span className="contoh-balon" aria-hidden="true"><BalonUdara siapa={teman(CONTOH).siapa} /><strong>Hadiah!</strong><Telunjuk /></span>
          <p>Ketuk balon udara di beranda untuk masuk ke taman. Di sana, geser untuk memutar, cubit untuk mendekat, dan ketuk tokohnya.</p>
        </div>
        <p>Hewan yang surahnya sudah disetor ikut tinggal di taman.</p>
      </Bagian>

      <Bagian id="siapkan" judul="Siapkan HP">
        <p>Cukup sekali, dan sebaiknya sebelum anak mulai bermain.</p>
        <h3>Pasang ikon Untai</h3>
        <PasangIkon />
        <h3>Atur di halaman Ayah Bunda</h3>
        <ul className="langkah-gambar">
          <li><span className="lencana" style={warnaDunia(teman(CONTOH).siapa)}><Benda siapa="tirukan" /></span><span><strong>Suara.</strong> Ketuk <N>Simpan suara di HP ini</N> saat ada Wi-Fi, sekitar {UKURAN_SUARA}. Setelah itu Untai bisa dipakai penuh tanpa internet.</span></li>
          <li><Simbol siapa="lonceng" /><span><strong>Pengingat.</strong> Pilih jamnya di <N>Pengingat murojaah</N>, lalu tambahkan ke kalender HP.</span></li>
          <li><TokohAnak anak={{ ...anak, rupa: anak.rupa === 'putra' ? 'putri' : 'putra', bulu: anak.bulu === 'daun' ? 'laut' : 'daun' }} kepala /><span><strong>Adik atau kakak.</strong> Ketuk <N>Tambah anak</N>, supaya kemajuannya tidak tercampur. Satu HP bisa untuk {MAKS_ANAK} anak.</span></li>
          <li><Simbol siapa="pesan" /><span><strong>Cadangan.</strong> Kemajuan hanya tersimpan di HP ini. Ketuk <N>Kirim ke HP lain</N>, lalu kirim pesannya ke nomor sendiri. Untai mengingatkan setelah beberapa kali setor.</span></li>
        </ul>
        <div className="aksi kiri"><button type="button" className="tombol" onClick={onOrtu}>Buka Ayah Bunda</button></div>
      </Bagian>

      <Bagian id="masalah" judul="Kalau ada masalah">
        <details className="lipat">
          <summary>Suara bacaannya tidak keluar</summary>
          <p>Naikkan volume HP dan periksa internetnya, lalu ketuk <N>Dengarkan</N> atau <N>Dengar lagi</N>. Supaya tidak bergantung pada internet, simpan suaranya di halaman Ayah Bunda.</p>
        </details>
        <details className="lipat">
          <summary>Kemajuan anak hilang</summary>
          <p>Kemajuan tersimpan di tempat Untai dibuka. Coba buka dari ikon atau browser yang biasa dipakai, karena keduanya bisa berbeda.</p>
          <p>Kalau data browser sudah dihapus, kemajuan hanya bisa kembali dari pesan cadangan: buka Ayah Bunda, lalu ketuk <N>Terima dari HP lain</N>.</p>
        </details>
        <details className="lipat">
          <summary>Mau ganti HP</summary>
          <p>Di HP lama, buka Ayah Bunda, lalu ketuk <N>Kirim ke HP lain</N>. Di HP baru, ketuk <N>Terima dari HP lain</N> dan tempel pesannya. Semua anak ikut pindah.</p>
        </details>
        <details className="lipat">
          <summary>Anak belum bisa membaca huruf Arab</summary>
          <p>Mulai dari Tirukan, karena cukup mendengar dan mengikuti. Lalu coba Susun dengan <N>Lihat bayangan</N>: anak mencocokkan bentuk katanya. Dampingi dulu sampai terbiasa.</p>
        </details>
        <details className="lipat">
          <summary>Tamannya tidak bisa diputar</summary>
          <p>HP yang kurang kuat memakai taman bergambar datar. Isinya sama, dan bisa digeser ke samping.</p>
        </details>
      </Bagian>

      <div className="penutup-panduan"><Hewan siapa={teman(CONTOH).siapa} raut="senang" /><button type="button" className="tombol utama" onClick={onMain}>Mulai bermain</button></div>
    </main>
  )
}
