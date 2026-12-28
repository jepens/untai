import { useState } from 'react'
import { NAMA, bagian, isiSarang, latihanAwal, type Kemajuan, type Latihan } from '../game/latihan'
import type { Surah } from '../game/susun'
import { Benda } from '../tokoh/Benda'
import { Dunia, Motif } from '../tokoh/Dunia'
import { teman } from '../tokoh/teman'
import { DUNIA, warnaDunia } from '../tokoh/warna'
import { Manyar } from './Manyar'
import { Sarang } from './Sarang'

type Props = {
  surah: Surah
  kemajuan: Kemajuan
  /** Sudah pernah disetor. */
  dihuni: boolean
  terakhir?: Latihan
  onMulai: (latihan: Latihan, dari: number) => void
  onSetoran: () => void
  onKembali: () => void
}

type Permainan = 'tirukan' | 'lengkapi' | 'susun' | 'sambung'
const PERMAINAN: { id: Permainan; label: string }[] = [
  { id: 'tirukan', label: 'Tirukan' },
  { id: 'lengkapi', label: 'Lengkapi' },
  { id: 'susun', label: 'Susun' },
  { id: 'sambung', label: 'Sambung' },
]
const KETERANGAN = { tirukan: 'Dengarkan ayatnya, lalu tirukan.', lengkapi: 'Cari kata yang hilang.', sambung: 'Pilih ayat sesudahnya.' }

export function LayarSurah({ surah, kemajuan, dihuni, terakhir, onMulai, onSetoran, onKembali }: Props) {
  const [latihan, setLatihan] = useState(() => latihanAwal(surah, kemajuan, terakhir))
  const permainan: Permainan = latihan === 'bayangan' || latihan === 'hafalan' ? 'susun' : latihan
  const { siapa } = teman(surah.nomor)
  const hasil = kemajuan[latihan] ?? {}
  const daftar = bagian(surah, latihan)
  const berikut = daftar.findIndex((i) => !hasil[surah.ayat[i].nomor])
  const adaHasil = daftar.some((i) => hasil[surah.ayat[i].nomor])
  const sebutan = (nomor: number) =>
    !hasil[nomor] ? 'belum dikerjakan' : latihan === 'tirukan' ? 'sudah ditirukan' : hasil[nomor] === 'mandiri' ? 'selesai sendiri' : 'selesai dengan bantuan'

  function pilih(p: Permainan) {
    // Susun dibuka di tahap bayangan, atau langsung dari hafalan kalau bayangannya sudah pernah selesai.
    if (p === 'susun') setLatihan(latihanAwal(surah, kemajuan, 'bayangan') === 'bayangan' ? 'bayangan' : 'hafalan')
    else setLatihan(p)
  }

  return (
    <main className="layar-surah berdunia" data-tepi={DUNIA[siapa].tepi} style={warnaDunia(siapa)}>
      <Dunia siapa={siapa} />
      <header className="judul">
        <button type="button" className="kembali" onClick={onKembali} aria-label="Kembali ke semua surah">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
        </button>
        <Sarang surah={surah.nomor} isi={isiSarang(surah, kemajuan)} dihuni={dihuni} raut="biasa" />
        <div>
          <p lang="ar" dir="rtl" className="judul-arab">{surah.arab}</p>
          <h1>{surah.nama}</h1>
          <p>{surah.artiNama}, {surah.ayat.length} ayat</p>
        </div>
      </header>

      <ol className="tirai" aria-label="Ayat dalam surah ini">
        {surah.ayat.map((a, i) => {
          const soal = daftar.indexOf(i)
          return (
            <li key={a.nomor}>
              <button type="button" className={`benang ${hasil[a.nomor] ?? 'belum'}`} disabled={soal === -1} onClick={() => onMulai(latihan, soal)}>
                <span className="benang-nomor">
                  {a.nomor}
                  <span className="tersembunyi"> ayat, {a.kata.length} kata, {soal === -1 ? 'ayat pembuka' : sebutan(a.nomor)}</span>
                </span>
                <span className="manik-baris" aria-hidden="true">
                  {soal !== -1 && soal === berikut && <Manyar className="manyar-beranda" />}
                  {a.kata.map((_, k) => <i key={k} />)}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="kendali">
        <Motif siapa={siapa} />
        <fieldset className="permainan">
          <legend className="tersembunyi">Permainan</legend>
          {PERMAINAN.map((p) => (
            <label key={p.id}>
              <input type="radio" name="permainan" checked={permainan === p.id} onChange={() => pilih(p.id)} />
              <span><Benda siapa={p.id} />{p.label}</span>
            </label>
          ))}
        </fieldset>
        {permainan === 'susun' ? (
          <fieldset className="tahap">
            <legend className="tersembunyi">Cara menyusun</legend>
            {([['bayangan', 'Lihat bayangan'], ['hafalan', 'Dari hafalan']] as const).map(([nilai, label]) => (
              <label key={nilai}>
                <input type="radio" name="tahap" checked={latihan === nilai} onChange={() => setLatihan(nilai)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <p className="keterangan">{KETERANGAN[permainan]}</p>
        )}
        <div className="pasangan">
          <button type="button" className="tombol" onClick={onSetoran} aria-label="Setor hafalan ke Ayah Bunda">Setor</button>
          <button type="button" className="tombol utama" onClick={() => onMulai(latihan, Math.max(0, berikut))}>
            {!adaHasil ? NAMA[latihan].mulai : berikut === -1 ? 'Ulangi' : `Lanjut ayat ${surah.ayat[daftar[berikut]].nomor}`}
          </button>
        </div>
      </div>
    </main>
  )
}
