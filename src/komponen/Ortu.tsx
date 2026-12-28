import { useEffect, useState } from 'react'
import { SURAH } from '../data/daftar'
import { DONASI } from '../donasi'
import { MAKS_ANAK, anakAktif, sebutAnak, type Keluarga } from '../game/anak'
import { ayatLemah } from '../game/latihan'
import { aturEfek, bunyikan, efekNyala } from '../game/efek'
import { JAM_AWAL, berkasIcs, jamSah, tautanGoogle } from '../game/kalender'
import { sebutHari, tanggalPanjang, type Hari } from '../game/murojaah'
import type { Simpanan } from '../game/simpanan'
import { JUMLAH_SUARA, QARI, UKURAN_SUARA, bisaSimpan, hapusSuara, simpanSuara, suaraTersimpan } from '../game/suara'
import { Halaman, Matahari } from '../tokoh/Langit'
import { Ayah, Bunda, TokohAnak } from '../tokoh/Orang'
import { Buku, Ponsel } from '../tokoh/Simbol'
import { Atas } from './Atas'
import { Donasi } from './Donasi'
import { Laporan } from './Laporan'
import { PasangIkon } from './PasangIkon'

function SuaraPerangkat() {
  const [tersimpan, setTersimpan] = useState<number | null>(null)
  const [sibuk, setSibuk] = useState(false)
  const [gagal, setGagal] = useState(false)

  useEffect(() => {
    suaraTersimpan().then(setTersimpan, () => setTersimpan(0))
  }, [])

  async function simpan() {
    setSibuk(true)
    setGagal(false)
    void navigator.storage?.persist?.()
    try {
      setGagal((await simpanSuara(setTersimpan)) < JUMLAH_SUARA)
    } catch {
      setGagal(true)
    }
    setSibuk(false)
  }

  async function hapus() {
    await hapusSuara()
    setTersimpan(0)
  }

  if (!bisaSimpan) return <p>Suara diputar lewat internet. Menyimpannya di HP butuh alamat yang aman (https).</p>
  if (tersimpan === null) return <p>Memeriksa suara yang tersimpan.</p>
  const lengkap = tersimpan >= JUMLAH_SUARA
  return (
    <>
      <p aria-live="polite">
        {lengkap
          ? 'Semua suara sudah tersimpan. Aplikasi bisa dipakai penuh tanpa internet.'
          : sibuk
            ? `Menyimpan ${tersimpan} dari ${JUMLAH_SUARA} suara.`
            : gagal
              ? `Baru ${tersimpan} dari ${JUMLAH_SUARA} suara tersimpan. Periksa internet, lalu coba lagi.`
              : `Permainan sudah bisa dibuka tanpa internet, tetapi suaranya belum. Ukuran unduhan sekitar ${UKURAN_SUARA}.`}
      </p>
      {(sibuk || (tersimpan > 0 && !lengkap)) && <progress max={JUMLAH_SUARA} value={tersimpan} aria-label="Suara tersimpan" />}
      <div className="aksi kiri">
        {!lengkap && (
          <button type="button" className="tombol utama" disabled={sibuk} onClick={simpan}>
            {tersimpan > 0 ? 'Lanjut menyimpan' : 'Simpan suara di HP ini'}
          </button>
        )}
        {tersimpan > 0 && !sibuk && <button type="button" className="tombol" onClick={hapus}>Hapus suara tersimpan</button>}
      </div>
    </>
  )
}

function unduhKalender(isi: string) {
  const alamat = URL.createObjectURL(new Blob([isi], { type: 'text/calendar' }))
  Object.assign(document.createElement('a'), { href: alamat, download: 'murojaah-untai.ics' }).click()
  // Safari masih membaca alamatnya sesaat sesudah diketuk.
  setTimeout(() => URL.revokeObjectURL(alamat), 60_000)
}

/** Browser tidak bisa mengingatkan saat aplikasinya tertutup, jadi pengingatnya dititipkan ke kalender HP. */
function PengingatKalender({ hari }: { hari: Hari }) {
  const [jam, setJam] = useState(JAM_AWAL)
  const acara = jamSah(jam) ? { jam, hari, alamat: location.origin } : undefined
  return (
    <>
      <p>Tambahkan ke kalender, supaya HP mengingatkan setiap hari. Surah yang waktunya diulang terlihat saat Untai dibuka.</p>
      <label className="jam">
        Ingatkan pukul
        <input type="time" value={jam} onChange={(e) => setJam(e.target.value)} />
      </label>
      {acara && (
        <div className="aksi kiri">
          <a className="tombol" href={tautanGoogle(acara)} target="_blank" rel="noreferrer">Google Calendar</a>
          <button type="button" className="tombol" onClick={() => unduhKalender(berkasIcs(acara))}>iPhone dan kalender lain</button>
        </div>
      )}
    </>
  )
}

function SuaraPermainan() {
  const [nyala, setNyala] = useState(efekNyala)
  function ganti(baru: boolean) {
    aturEfek(baru)
    setNyala(baru)
    bunyikan('kicau')
  }
  return (
    <>
      <p>Ketukan kayu, kicau burung, dan suara hewan saat bermain. Selalu diam selama ayat dibacakan.</p>
      <label className="centang"><input type="checkbox" checked={nyala} onChange={(e) => ganti(e.target.checked)} />Nyalakan suara permainan</label>
    </>
  )
}

type Props = {
  keluarga: Keluarga
  /** Catatan anak yang sedang dipilih. */
  simpanan: Simpanan
  hari: Hari
  /** Hari cadangan terakhir dibuat, dan jumlah setoran sesudahnya. */
  cadangan?: Hari
  belumIkut: number
  /** Sudah waktunya diingatkan membuat cadangan. */
  ingatkan: boolean
  onPilih: (id: number) => void
  onProfil: (id?: number) => void
  onKirim: () => void
  onTerima: () => void
  onPanduan: () => void
  onKembali: () => void
}

export function Ortu({ keluarga, simpanan, hari, cadangan, belumIkut, ingatkan, onPilih, onProfil, onKirim, onTerima, onPanduan, onKembali }: Props) {
  const jadwal = SURAH.flatMap((s) => (simpanan.murojaah[s.nomor] ? [{ surah: s, ...simpanan.murojaah[s.nomor] }] : []))
    .sort((a, b) => a.jatuhTempo.localeCompare(b.jatuhTempo))
  const lemah = SURAH.map((s) => ({ surah: s, ayat: ayatLemah(s, simpanan.kemajuan[s.nomor] ?? {}) })).filter((x) => x.ayat.length)
  const aktif = anakAktif(keluarga)
  const banyak = keluarga.daftar.length > 1
  const milik = banyak ? ` ${sebutAnak(aktif)}` : ''

  return (
    <main className="ortu">
      <Atas judul="Ayah Bunda" keterangan="Kembali ke beranda" onKembali={onKembali} />
      <Matahari className="surya" />
      <div className="pentas keluarga"><Halaman className="halaman" masjid={false} /><Ayah />{keluarga.daftar.map((a) => <TokohAnak key={a.id} anak={a} />)}<Bunda gaya="melambai" /></div>

      {ingatkan && (
        <section className="ajak-panduan">
          <Ponsel />
          <div>
            <h2>Simpan cadangan, yuk</h2>
            <p>{cadangan ? `Sudah ${belumIkut} kali setor sejak cadangan terakhir.` : `Sudah ${belumIkut} kali setor, dan belum ada cadangannya.`} Kirim ke nomor Anda sendiri, untuk berjaga kalau HP hilang.</p>
            <button type="button" className="tombol utama" onClick={onKirim}>Kirim cadangan</button>
          </div>
        </section>
      )}

      <section className="ajak-panduan">
        <Buku />
        <div><p>Cara bermain, menyetor, dan menyiapkan HP, lengkap dengan gambar.</p><button type="button" className="tombol utama" onClick={onPanduan}>Buka panduan</button></div>
      </section>

      <section>
        <h2>Anak</h2>
        {banyak ? (
          <fieldset className="pilihan-bulu">
            <legend className="tersembunyi">Catatan yang ditampilkan</legend>
            {keluarga.daftar.map((a) => (
              <label key={a.id}>
                <input type="radio" name="anak" checked={a.id === aktif.id} onChange={() => onPilih(a.id)} />
                <span><TokohAnak anak={a} kepala />{sebutAnak(a)}</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <p>Kalau HP ini dipakai lebih dari satu anak, tambahkan saudaranya supaya kemajuannya tidak tercampur.</p>
        )}
        <div className="aksi kiri">
          {keluarga.daftar.length < MAKS_ANAK && <button type="button" className="tombol" onClick={() => onProfil()}>Tambah anak</button>}
          <button type="button" className="tombol" onClick={() => onProfil(aktif.id)}>
            {aktif.nama ? `Ubah ${aktif.nama}` : banyak ? `Beri nama ${sebutAnak(aktif)}` : 'Beri nama'}
          </button>
        </div>
      </section>

      <section>
        <h2>Pekan ini{banyak && `, ${sebutAnak(aktif)}`}</h2>
        <Laporan key={aktif.id} anak={aktif} simpanan={simpanan} hari={hari} lemah={lemah.map((x) => ({ nama: x.surah.nama, ayat: x.ayat }))} />
      </section>

      <section>
        <h2>Jadwal murojaah{milik}</h2>
        {jadwal.length ? (
          <ul className="jadwal">
            {jadwal.map((j) => (
              <li key={j.surah.nomor}>
                <strong>{j.surah.nama}</strong>
                <span>{sebutHari(j.jatuhTempo, hari)}{j.jatuhTempo > hari && `, ${tanggalPanjang(j.jatuhTempo)}`}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>Belum ada surah yang disetor. Kalau anak sudah hafal, buka surahnya, tekan Setor, lalu simak bacaannya.</p>
        )}
        <p>Surah yang lancar diulang setelah 1, 3, 7, 14, lalu 30 hari. Kalau perlu diulang, jadwalnya kembali ke besok.</p>
      </section>

      <section>
        <h2>Ayat{milik} yang masih dibantu</h2>
        {lemah.length ? (
          <ul className="jadwal">
            {lemah.map((x) => <li key={x.surah.nomor}><strong>{x.surah.nama}</strong><span>ayat {x.ayat.join(', ')}</span></li>)}
          </ul>
        ) : (
          <p>Belum ada. Daftar ini terisi saat anak bermain Susun dari hafalan dan Sambung ayat.</p>
        )}
      </section>

      <section>
        <h2>Pengingat murojaah</h2>
        <PengingatKalender hari={hari} />
      </section>

      <section>
        <h2>Suara permainan</h2>
        <SuaraPermainan />
      </section>

      <section>
        <h2>Ikon di layar utama</h2>
        <PasangIkon />
      </section>

      <section>
        <h2>Suara tanpa internet</h2>
        <SuaraPerangkat />
      </section>

      <section>
        <h2>Cadangan dan pindah HP</h2>
        <p>Kemajuan{banyak ? ' semua anak' : ''} bisa dibawa ke HP lain lewat pesan, misalnya WhatsApp.</p>
        <div className="aksi kiri">
          <button type="button" className="tombol" onClick={onKirim}>Kirim ke HP lain</button>
          <button type="button" className="tombol" onClick={onTerima}>Terima dari HP lain</button>
        </div>
        <p>Kemajuan hanya tersimpan di browser ini. Kirim pesannya ke nomor Anda sendiri sesekali, supaya ada cadangan kalau HP hilang atau data browser dihapus.</p>
        {cadangan && <p>Cadangan terakhir dibuat {cadangan === hari ? 'hari ini' : tanggalPanjang(cadangan)}.</p>}
      </section>

      {(DONASI.tautan || import.meta.env.DEV) && <Donasi {...DONASI} />}

      <section>
        <h2>Tentang aplikasi ini</h2>
        <p>Bacaan: {QARI}.</p>
        <p>Nama dan kemajuan anak disimpan di perangkat ini, tidak dikirim ke kami.</p>
        <p>Suara anak tidak direkam, dan tidak ada iklan atau pelacak.</p>
      </section>
    </main>
  )
}
