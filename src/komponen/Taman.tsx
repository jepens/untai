import { useState } from 'react'
import { SURAH } from '../data/daftar'
import { sebutAnak, type Anak } from '../game/anak'
import { bunyikan } from '../game/efek'
import type { Hari } from '../game/murojaah'
import type { Simpanan } from '../game/simpanan'
import { HIASAN, SEMUA_HIASAN, TARGET_AYAT, hadiahMenunggu, sisaAyat, tawaran, type NamaHiasan } from '../game/taman'
import { Sentuh } from '../tokoh/Hiasan'
import { Hiasan } from '../tokoh/HiasanTaman'
import { TokohAnak } from '../tokoh/Orang'
import { teman } from '../tokoh/teman'
import { malam } from '../waktu'
import { Atas, Bintang } from './Atas'
import { Kebun3D } from './Kebun3D'
import { KebunDatar } from './KebunDatar'

type Props = {
  anak: Anak
  simpanan: Simpanan
  hari: Hari
  onPilih: (n: NamaHiasan) => void
  onMain: () => void
  onKembali: () => void
}

/** Sekali ketahuan tidak sanggup 3D, taman 2D dipakai terus sampai aplikasinya ditutup. */
let sanggup = true

/** Taman milik anak. Tiap hari berlatih menambah satu hiasan yang dipilihnya sendiri. */
export function Taman({ anak, simpanan: { riwayat, taman, murojaah }, hari, onPilih, onMain, onKembali }: Props) {
  const [baru, setBaru] = useState<NamaHiasan>()
  const [datar, setDatar] = useState(!sanggup)
  const [gelap, setGelap] = useState(malam)
  const menunggu = hadiahMenunggu(riwayat, taman)
  const sisa = sisaAyat(riwayat, taman, hari)
  const penuh = taman.length >= SEMUA_HIASAN.length
  const memilih = menunggu > 0 && !baru
  const penghuni = SURAH.filter((s) => murojaah[s.nomor]).map((s) => teman(s.nomor).siapa)

  function pilih(n: NamaHiasan) {
    onPilih(n)
    setBaru(n)
    bunyikan('selesai')
  }

  const kata = baru
    ? `${HIASAN[baru]} sudah ada di tamanmu.${menunggu || sisa || penuh ? '' : ' Besok ada hadiah lagi.'}`
    : menunggu
      ? 'Ada hadiah! Pilih satu untuk tamanmu.'
      : penuh
        ? 'Masyaallah, tamanmu sudah lengkap.'
        : sisa
          ? `Tinggal ${sisa} ayat lagi, lalu buka hadiah.`
          : 'Hadiah hari ini sudah dibuka. Besok ada lagi.'

  return (
    <main className={gelap && !datar ? 'taman gelap' : 'taman'}>
      <Atas judul={`Taman ${anak.nama ? sebutAnak(anak) : 'kamu'}`} keterangan="Kembali" onKembali={onKembali}>
        <span className="isi-taman">{taman.length} dari {SEMUA_HIASAN.length} hiasan</span>
      </Atas>
      {datar ? <KebunDatar hiasan={taman} teman={penghuni} baru={baru} /> : <Kebun3D anak={anak} hiasan={taman} teman={penghuni} baru={baru} gelap={gelap} onGelap={setGelap} onGagal={() => { sanggup = false; setDatar(true) }} />}
      <div className="kendali padang">
        <Sentuh className="tokoh-anak"><TokohAnak anak={anak} raut={menunggu || baru ? 'senang' : 'biasa'} gaya={baru ? 'bersorak' : 'melambai'} /></Sentuh>
        <div className="ajakan">
          <p className="ucapan" aria-live="polite">{kata}</p>
          {!memilih && !baru && sisa > 0 && <Bintang jumlah={TARGET_AYAT} sudah={TARGET_AYAT - sisa} />}
          {memilih ? null : baru && menunggu ? (
            <button type="button" className="tombol utama" onClick={() => setBaru(undefined)}>Buka hadiah lagi</button>
          ) : (
            <button type="button" className="tombol utama" onClick={onMain}>{sisa > 0 ? 'Ayo berlatih' : 'Ke beranda'}</button>
          )}
        </div>
        {memilih && (
          <div className="pilih-hadiah">
            {tawaran(taman).map((n) => <button type="button" key={n} onClick={() => pilih(n)}><Hiasan siapa={n} /><strong>{HIASAN[n]}</strong></button>)}
          </div>
        )}
      </div>
    </main>
  )
}
