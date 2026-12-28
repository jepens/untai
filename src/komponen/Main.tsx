import { useEffect, useRef, useState } from 'react'
import { SURAH } from '../data/daftar'
import { bagian, type Latihan } from '../game/latihan'
import { bunyikan } from '../game/efek'
import { useSuara } from '../game/suara'
import { buatLengkapi, buatPutaran, buatSambung, hasilPutaran, mintaBantuan, pilihKeping, selesai, type Surah } from '../game/susun'
import type { Catatan } from '../layar'
import { Dunia, Motif } from '../tokoh/Dunia'
import { Hewan } from '../tokoh/Hewan'
import { Sentuh } from '../tokoh/Hiasan'
import { teman } from '../tokoh/teman'
import type { Raut } from '../tokoh/Wajah'
import { DUNIA, warnaDunia } from '../tokoh/warna'
import { Atas } from './Atas'
import { Untaian, type Keadaan } from './Untaian'
import { useMuat } from './useMuat'

type LatihanKata = Exclude<Latihan, 'tirukan'>
type Props = {
  surah: Surah
  latihan: LatihanKata
  dari: number
  onAyatJadi: (c: Catatan) => void
  onSelesai: () => void
  onKembali: () => void
}

const AJAKAN: Record<LatihanKata, string> = {
  lengkapi: 'Kata apa yang hilang?',
  bayangan: 'Ketuk kata berikutnya',
  hafalan: 'Ketuk kata berikutnya',
  sambung: 'Ayat apa sesudah ini?',
}

function soalBaru(surah: Surah, latihan: LatihanKata, i: number) {
  if (latihan === 'lengkapi') return buatLengkapi(surah, surah.ayat[i])
  if (latihan === 'sambung') return buatSambung(surah, i - 1, SURAH.filter((s) => s.nomor !== surah.nomor).flatMap((s) => s.ayat))
  return buatPutaran(surah, surah.ayat[i], latihan)
}

export function Main({ surah, latihan, dari, onAyatJadi, onSelesai, onKembali }: Props) {
  const daftar = bagian(surah, latihan)
  const [urut, setUrut] = useState(dari)
  // Susun dengan bayangan selalu diawali menyimak. Latihan lain langsung bermain.
  const [menyimak, setMenyimak] = useState(latihan === 'bayangan')
  const [putaran, setPutaran] = useState(() => soalBaru(surah, latihan, daftar[dari]))
  const [goyang, setGoyang] = useState<{ id: number; ke: number } | null>(null)
  const mulai = useRef(0)
  const { status, putar, henti } = useSuara()

  const i = daftar[urut]
  const ayat = surah.ayat[i]
  const jadi = selesai(putaran)
  const sambung = latihan === 'sambung'
  /** Di Sambung, panggung menampilkan ayat sebelumnya sampai sambungannya ketemu. */
  const tampil = sambung && !jadi ? surah.ayat[i - 1] : ayat
  const terakhir = urut === daftar.length - 1
  const bersuara = status === 'main' || status === 'memuat'
  // Dari hafalan berarti tanpa menyimak dulu. Kalau lupa, anak memakai "Bantu aku" dan itu tercatat.
  const bolehDengar = menyimak || jadi || latihan !== 'hafalan'
  const wadah = useMuat(`${latihan}-${urut}`)
  const { siapa } = teman(surah.nomor)

  // Sekali saat layar dibuka. Ayat berikutnya diputar oleh lanjut().
  useEffect(() => {
    mulai.current = Date.now()
    const awal = bagian(surah, latihan)[dari]
    if (latihan === 'bayangan') putar(surah.nomor, surah.ayat[awal].nomor)
    if (latihan === 'sambung') putar(surah.nomor, surah.ayat[awal - 1].nomor)
  }, [surah, latihan, dari, putar])

  // Selama ayat dibacakan, temannya ikut diam menyimak.
  const raut: Raut = bersuara ? 'simak' : jadi ? 'senang' : goyang ? 'bingung' : 'biasa'

  function keadaan(k: number): Keadaan {
    if (menyimak) return 'terisi'
    if (sambung) return jadi ? 'baru' : 'terisi'
    const ke = putaran.lubang.indexOf(k)
    if (ke === -1) return 'terisi'
    return ke < putaran.posisi ? 'baru' : ke === putaran.posisi ? 'aktif' : 'kosong'
  }

  function pilih(id: number) {
    const { putaran: baru, benar } = pilihKeping(putaran, id)
    if (baru === putaran) return
    setPutaran(baru)
    setGoyang(benar ? null : { id, ke: (goyang?.ke ?? 0) + 1 })
    // Kata terakhir tanpa ketukan, karena ayatnya langsung dibacakan.
    if (!selesai(baru)) bunyikan(benar ? 'ketuk' : 'salah')
    else {
      putar(surah.nomor, ayat.nomor)
      onAyatJadi({
        ayat: ayat.nomor,
        hasil: hasilPutaran(baru),
        salah: baru.salah,
        bantuan: baru.jumlahBantuan,
        detik: Math.round((Date.now() - mulai.current) / 1000),
      })
    }
  }

  function bantu() {
    setPutaran(mintaBantuan(putaran))
    bunyikan('kicau')
  }

  function susun() {
    henti()
    setMenyimak(false)
    mulai.current = Date.now()
  }

  function lanjut() {
    henti()
    if (terakhir) return onSelesai()
    const berikut = daftar[urut + 1]
    setUrut(urut + 1)
    setPutaran(soalBaru(surah, latihan, berikut))
    setGoyang(null)
    setMenyimak(latihan === 'bayangan')
    mulai.current = Date.now()
    if (latihan === 'bayangan') putar(surah.nomor, surah.ayat[berikut].nomor)
  }

  function dengar() {
    if (bersuara) return henti()
    setGoyang(null)
    putar(surah.nomor, tampil.nomor)
  }

  const suaraGagal = status === 'gagal' && 'Suara belum bisa diputar. Periksa internet.'
  const tombolDengar = (
    <button type="button" className="tombol" onClick={dengar}>
      {bersuara ? 'Berhenti' : 'Dengarkan'}
    </button>
  )

  return (
    <main className={bersuara ? 'main berdunia hening' : 'main berdunia'} data-tepi={DUNIA[siapa].tepi} style={warnaDunia(siapa)} ref={wadah}>
      <Dunia siapa={siapa} />
      <Atas judul={`${surah.nama} ayat ${tampil.nomor} dari ${surah.ayat.length}`} keterangan="Kembali ke daftar ayat" onKembali={onKembali} langkah={{ jumlah: daftar.length, sudah: urut + (jadi ? 1 : 0) }} />

      <section className="panggung">
        <Untaian key={`${urut}-${tampil.nomor}`} kata={tampil.kata} keadaan={keadaan} samar={latihan === 'bayangan'} />
        <div className="sapa">
          <Sentuh key={bersuara ? 'diam' : `${raut}-${putaran.posisi}`} className="teman" bunyi={siapa}><Hewan siapa={siapa} raut={raut} className={raut === 'simak' ? '' : 'lompat'} /></Sentuh>
          <p className={menyimak || jadi ? 'arti' : 'arti ucapan'} aria-live="polite">{menyimak || jadi ? ayat.arti : goyang ? 'Hampir! Coba yang lain.' : suaraGagal || AJAKAN[latihan]}</p>
        </div>
      </section>

      <section className="keranjang">
        <Motif siapa={siapa} />
        {menyimak ? (
          <div className="aksi">
            {suaraGagal && <p className="puji" role="alert">{suaraGagal}</p>}
            {tombolDengar}
            <button type="button" className="tombol utama" onClick={susun}>Susun ayat ini</button>
          </div>
        ) : jadi ? (
          <div className="aksi">
            <p className="puji" aria-live="polite">{suaraGagal || (hasilPutaran(putaran) === 'mandiri' ? 'Masyaallah, kamu bisa sendiri.' : 'Alhamdulillah, ayat ini selesai.')}</p>
            {tombolDengar}
            <button type="button" className="tombol utama" onClick={lanjut}>{terakhir ? 'Lihat hasilnya' : 'Ayat berikutnya'}</button>
          </div>
        ) : (
          <>
            <div className={sambung ? 'kartu-baris' : 'keping-baris'} lang="ar" dir="rtl">
              {putaran.keping.map((k) => (
                <button
                  type="button"
                  key={goyang?.id === k.id ? `${k.id}-${goyang.ke}` : k.id}
                  className={`keping ${k.terpakai ? 'terpakai' : ''} ${putaran.petunjuk === k.id ? 'petunjuk' : ''} ${goyang?.id === k.id ? 'goyang' : ''}`}
                  disabled={k.terpakai}
                  onClick={() => pilih(k.id)}
                >
                  {k.teks}
                </button>
              ))}
            </div>
            <div className="aksi">
              {bolehDengar && tombolDengar}
              <button type="button" className="tombol" disabled={putaran.petunjuk !== null} onClick={bantu}>
                Bantu aku
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
