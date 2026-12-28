import { Fragment } from 'react'
import { BASMALAH } from '../data/daftar'
import type { Kata, Surah } from '../game/susun'

/** Tanda waqaf dan rukuk yang berdiri sendiri dibuat kecil dan berwarna lain, supaya tidak terbaca sebagai huruf. */
const TulisKata = ({ awal, teks, tanda }: Kata) => (
  <>
    {awal}{teks}
    {tanda && <span className="tanda"> {tanda}</span>}
  </>
)

/** Teks lengkap untuk dibaca. Nomor ayat menempel pada kata terakhir, supaya tidak jatuh sendirian ke baris baru. */
export function SurahUtuh({ surah }: { surah: Surah }) {
  return (
    <div className="surah-utuh" lang="ar" dir="rtl">
      {surah.nomor !== 1 && <p className="basmalah">{BASMALAH.map((k) => k.teks).join(' ')}</p>}
      {surah.ayat.map((a) => (
        <p key={a.nomor}>
          {a.kata.slice(0, -1).map((k, i) => <Fragment key={i}><TulisKata {...k} /> </Fragment>)}
          <span className="akhir-ayat">
            <TulisKata {...a.kata[a.kata.length - 1]} /> <span className="nomor-ayat">{a.nomor.toLocaleString('ar-EG')}</span>
          </span>
        </p>
      ))}
    </div>
  )
}
