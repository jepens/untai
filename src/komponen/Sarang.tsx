import { useId } from 'react'
import { KepalaHewan } from '../tokoh/Hewan'
import type { Raut } from '../tokoh/Wajah'
import { teman } from '../tokoh/teman'
import { warnaDunia } from '../tokoh/warna'
import { Manyar } from './Manyar'

const BADAN = 'M60 8C54 30 10 42 8 88c-1 32 24 48 52 48s53-16 52-48C110 42 66 30 60 8z'
/** Di atas garis tengah lubang, telinga dan leher boleh keluar. Di bawahnya, badan tetap di dalam. */
const TERLIHAT = 'M-60-90H180V86H97A37 37 0 0 1 23 86H-60z'
const ANYAMAN = 'M0 30q60 16 120 0M0 46q60 16 120 0M0 62q60 16 120 0M0 78q60 16 120 0M0 94q60 16 120 0M0 110q60 16 120 0M0 126q60 16 120 0M14 0q-12 70 30 140M38 0q-14 70 22 140M62 0q6 70 0 140M84 0q16 70-22 140M106 0q12 70-30 140'

type Props = {
  surah: number
  /** 0 sampai 1. Sarang teranyam dari atas ke bawah. */
  isi: number
  /** Surahnya sudah disetor: burung milik anak ikut bertengger di sana. */
  dihuni: boolean
  raut?: Raut
}

export function Sarang({ surah, isi, dihuni, raut }: Props) {
  const id = useId()
  const { siapa } = teman(surah)
  const tidur = isi === 0 && !dihuni && !raut
  // Kepala jerapah muncul di atas sarang, hanya lehernya yang muat di lubang.
  const naik = siapa === 'jerapah' ? 40 : 0
  return (
    <span className="sarang" style={warnaDunia(siapa)} aria-hidden="true">
      <svg className="tokoh" viewBox="0 0 120 140">
        <defs>
          <clipPath id={`${id}b`}><path d={BADAN} /></clipPath>
          <clipPath id={`${id}d`}><path d={TERLIHAT} /></clipPath>
          <clipPath id={`${id}t`}><rect width="120" height={8 + isi * 130} /></clipPath>
        </defs>
        <path d={BADAN} className="sarang-kosong" />
        {isi > 0 && (
          <g clipPath={`url(#${id}t)`}>
            <g clipPath={`url(#${id}b)`}><path d={BADAN} className="sarang-isi" /><path className="sarang-anyam" d={ANYAMAN} /></g>
          </g>
        )}
        <path d={BADAN} className={isi > 0 ? 'sarang-tepi ada' : 'sarang-tepi'} />
        <circle cx="60" cy="86" r="37" className={isi > 0 ? 'sarang-lubang ada' : 'sarang-lubang'} />
        <g clipPath={`url(#${id}d)`}>
          <g transform={`translate(27 ${50 - naik}) scale(0.66)`}><KepalaHewan siapa={siapa} raut={raut ?? (tidur ? 'tidur' : dihuni ? 'senang' : 'biasa')} /></g>
        </g>
        {tidur && <path className="sarang-z" d="M96 40h9l-9 10h9M110 24h6l-6 7h6" />}
      </svg>
      {dihuni && <Manyar className="manyar-sarang" />}
    </span>
  )
}
