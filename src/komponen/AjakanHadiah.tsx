import { Kado } from '../tokoh/HiasanTaman'

export type Hadiah = { menunggu: number; sisa: number; onTaman: () => void }

/** Di layar hasil: tombol membuka hadiah, atau berapa ayat lagi sampai hadiah hari ini. */
export function AjakanHadiah({ menunggu, sisa, onTaman }: Hadiah) {
  if (menunggu > 0) return <button type="button" className="tombol hadiah" onClick={onTaman}><Kado />Buka hadiah</button>
  if (sisa > 0) return <p className="sisa-hadiah"><Kado />Tinggal {sisa} ayat lagi untuk hadiah hari ini.</p>
  return null
}
