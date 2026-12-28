import { useState } from 'react'
import type { Anak } from '../game/anak'
import { pekan, ringkasPekan, sebutSetor, susunLaporan } from '../game/laporan'
import type { Hari } from '../game/murojaah'
import { berlatih } from '../game/riwayat'
import type { Simpanan } from '../game/simpanan'
import { KirimTeks } from './KirimTeks'

const namaHari = (h: Hari) => new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'UTC' }).format(Date.parse(`${h}T00:00:00Z`))

type Props = { anak: Anak; simpanan: Simpanan; hari: Hari; lemah: { nama: string; ayat: number[] }[] }

export function Laporan({ anak, simpanan: { riwayat, taman }, hari, lemah }: Props) {
  const [denganNama, setDenganNama] = useState(false)
  const r = ringkasPekan(riwayat, hari)
  const nama = denganNama && anak.nama ? anak.nama : undefined
  return (
    <>
      <ol className="pekan">
        {pekan(riwayat, hari).map((p) => (
          <li key={p.hari} className={berlatih(p.isi) ? 'ada' : undefined}>
            {namaHari(p.hari)}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.500 2.900 6.200 6.700.8-5 4.600 1.300 6.700-5.900-3.300-5.900 3.300 1.300-6.700-5-4.600 6.700-.8z" /></svg>
            <span className="tersembunyi">{berlatih(p.isi) ? 'berlatih' : 'tidak berlatih'}</span>
          </li>
        ))}
      </ol>
      <p>
        {r.hari
          ? `Berlatih ${r.hari} hari${r.menit ? `, sekitar ${r.menit} menit` : ''}.${r.ayat ? ` Menyelesaikan ${r.ayat} ayat, ${r.bantu} di antaranya dengan bantuan.` : ''}`
          : 'Belum ada latihan dalam tujuh hari terakhir.'}
      </p>
      {r.setor.length > 0 && <p>Disetor: {sebutSetor(r)}.</p>}
      <p>Laporan ini bisa dikirim ke guru ngaji atau pembuat Untai. Tidak ada yang terkirim kalau Anda tidak mengirimnya.</p>
      {anak.nama && (
        <label className="centang"><input type="checkbox" checked={denganNama} onChange={(e) => setDenganNama(e.target.checked)} />Sertakan nama {anak.nama}</label>
      )}
      <KirimTeks sebut="laporan" teks={susunLaporan({ riwayat, hari, lemah, hiasan: taman.length, nama })} />
    </>
  )
}
