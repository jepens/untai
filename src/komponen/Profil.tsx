import { useState, type FormEvent } from 'react'
import { BULU, MAKS_NAMA, SEBUT_RUPA, SEMUA_BULU, SEMUA_RUPA, buluKosong, salahNama, sebutAnak, type Bulu, type Keluarga, type Rupa } from '../game/anak'
import { TokohAnak } from '../tokoh/Orang'
import { Atas } from './Atas'
import { Manyar } from './Manyar'

type Props = {
  keluarga: Keluarga
  /** Kosong berarti menambah anak baru. */
  id?: number
  onSimpan: (nama: string, bulu: Bulu, rupa: Rupa | undefined) => void
  onHapus: () => void
  onKembali: () => void
}

/** Menghapus kemajuan berbulan-bulan harus disengaja, jadi namanya diketik dulu. Anak kecil tidak akan lolos tanpa sadar. */
function Hapus({ nama, onHapus }: { nama: string; onHapus: () => void }) {
  const [buka, setBuka] = useState(false)
  const [ketik, setKetik] = useState('')
  if (!buka)
    return <button type="button" className="tombol" onClick={() => setBuka(true)}>Hapus {nama}</button>
  return (
    <div className="hapus">
      <p>Semua kemajuan dan jadwal murojaah {nama} akan hilang, dan tidak bisa dikembalikan.</p>
      <label>
        Ketik “{nama}” untuk menghapus
        <input type="text" value={ketik} onChange={(e) => setKetik(e.target.value)} autoComplete="off" autoCapitalize="words" />
      </label>
      <div className="aksi kiri">
        <button type="button" className="tombol bahaya" disabled={ketik.trim().toLowerCase() !== nama.toLowerCase()} onClick={onHapus}>Hapus {nama}</button>
        <button type="button" className="tombol" onClick={() => setBuka(false)}>Tidak jadi</button>
      </div>
    </div>
  )
}

export function Profil({ keluarga, id, onSimpan, onHapus, onKembali }: Props) {
  const anak = keluarga.daftar.find((a) => a.id === id)
  const bebas = buluKosong(keluarga, id)
  const [nama, setNama] = useState(anak?.nama ?? '')
  const [bulu, setBulu] = useState<Bulu>(anak?.bulu ?? bebas[0])
  const [rupa, setRupa] = useState(anak?.rupa)
  const [salah, setSalah] = useState<string>()

  function kirim(e: FormEvent) {
    e.preventDefault()
    const pesan = salahNama(keluarga, nama, id)
    setSalah(pesan)
    if (!pesan) onSimpan(nama, bulu, rupa)
  }

  return (
    <main className="ortu">
      <Atas judul={anak ? `Ubah ${sebutAnak(anak)}` : 'Tambah anak'} keterangan="Kembali ke Ayah Bunda" onKembali={onKembali} />
      <form onSubmit={kirim} noValidate>
        <label>
          Nama panggilan
          <input
            type="text"
            value={nama}
            maxLength={MAKS_NAMA}
            onChange={(e) => { setNama(e.target.value); setSalah(undefined) }}
            autoComplete="off"
            autoCapitalize="words"
            aria-invalid={!!salah}
            aria-describedby={salah ? 'salah-nama' : undefined}
          />
        </label>
        {salah && <p id="salah-nama" className="salah" role="alert">{salah}</p>}
        <fieldset>
          <legend>Tokohnya</legend>
          <div className="pilihan-bulu dua">
            {SEMUA_RUPA.map((r) => (
              <label key={r}>
                <input type="radio" name="rupa" checked={rupa === r} onChange={() => setRupa(r)} />
                <span><TokohAnak anak={{ rupa: r, bulu }} raut={rupa === r ? 'senang' : 'biasa'} gaya={rupa === r ? 'bersorak' : 'berdiri'} />{SEBUT_RUPA[r]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Warnanya</legend>
          <div className="pilihan-bulu">
            {SEMUA_BULU.map((b) => (
              <label key={b}>
                <input type="radio" name="bulu" checked={bulu === b} disabled={!bebas.includes(b)} onChange={() => setBulu(b)} />
                <span><Manyar bulu={b} />{BULU[b].sebut}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {bebas.length < SEMUA_BULU.length && <p>Warna yang pudar sudah dipakai saudaranya.</p>}
        <div className="aksi kiri">
          <button type="submit" className="tombol utama">Simpan</button>
        </div>
      </form>
      {anak && keluarga.daftar.length > 1 && (
        <section>
          <Hapus nama={sebutAnak(anak)} onHapus={onHapus} />
        </section>
      )}
    </main>
  )
}
