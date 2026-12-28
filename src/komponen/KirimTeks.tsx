import { useState } from 'react'
import { bagikan, bisaBagikan, salin } from '../bagikan'

/** Tombol mengirim teks lewat menu berbagi HP, atau menyalinnya kalau menunya tidak ada. Tidak ada yang terkirim sendiri. */
export function KirimTeks({ teks, sebut, onJadi }: { teks: string; sebut: 'pesan' | 'laporan'; onJadi?: () => void }) {
  const [salinan, setSalinan] = useState<{ teks: string; jadi: boolean }>()
  // Isi yang berubah setelah disalin harus disalin ulang, jadi keterangannya ikut hilang.
  const jadi = salinan?.teks === teks ? salinan.jadi : undefined
  const Sebut = sebut === 'pesan' ? 'Pesan' : 'Laporan'
  return (
    <>
      <div className="aksi kiri">
        {bisaBagikan && <button type="button" className="tombol utama" onClick={() => void bagikan(teks).then((jadi) => jadi && onJadi?.())}>Kirim {sebut}</button>}
        <button type="button" className={bisaBagikan ? 'tombol' : 'tombol utama'} onClick={() => void salin(teks).then((jadi) => { setSalinan({ teks, jadi }); if (jadi) onJadi?.() })}>Salin {sebut}</button>
      </div>
      <p role="status">
        {jadi === true && `${Sebut} tersalin. Buka WhatsApp, lalu tempel di percakapan yang dituju.`}
        {jadi === false && `${Sebut} tidak bisa disalin di sini. Tekan lama tulisan di bawah, lalu salin sendiri.`}
      </p>
      {jadi === false && <textarea readOnly rows={8} value={teks} aria-label={`${Sebut} untuk disalin`} onFocus={(e) => e.target.select()} />}
    </>
  )
}
