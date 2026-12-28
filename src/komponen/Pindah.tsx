import { useMemo, useState } from 'react'
import { sebutAnak, type Anak, type Keluarga } from '../game/anak'
import { tanggalPanjang, type Hari } from '../game/murojaah'
import { bacaKode, buatKode, gabung, kosongkah, ringkas, susunPesan, type Catatan, type Gabungan } from '../game/pindah'
import { TokohAnak } from '../tokoh/Orang'
import { Atas } from './Atas'
import { KirimTeks } from './KirimTeks'

type Milik = (id: number) => Catatan

function DaftarAnak({ isi }: { isi: (Anak & { ket: string })[] }) {
  return (
    <ul className="daftar-anak">
      {isi.map((a) => <li key={a.id}><TokohAnak anak={a} kepala /><span><strong>{a.nama}</strong>{a.ket}</span></li>)}
    </ul>
  )
}

export function Kirim({ keluarga, milik, hari, onJadi, onKembali }: { keluarga: Keluarga; milik: Milik; hari: Hari; onJadi: () => void; onKembali: () => void }) {
  const anak = keluarga.daftar.map((a) => ({ ...a, catatan: milik(a.id) }))
  const pesan = susunPesan(anak.map(sebutAnak), tanggalPanjang(hari), buatKode(anak.map((a) => ({ nama: a.nama, bulu: a.bulu, rupa: a.rupa, ...a.catatan }))))

  if (anak.every((a) => kosongkah(a.catatan)))
    return (
      <main className="ortu">
        <Atas judul="Kirim kemajuan" keterangan="Kembali ke Ayah Bunda" onKembali={onKembali} />
        <section><p>Belum ada kemajuan yang bisa dikirim dari HP ini.</p></section>
      </main>
    )
  return (
    <main className="ortu">
      <Atas judul="Kirim kemajuan" keterangan="Kembali ke Ayah Bunda" onKembali={onKembali} />
      <section>
        <p>Kemajuan ini dikirim sebagai pesan berisi kode. Kirim ke nomor Anda sendiri atau ke HP keluarga, karena nama anak ada di dalamnya.</p>
        <DaftarAnak isi={anak.map((a) => ({ ...a, nama: sebutAnak(a), ket: ringkas(a.catatan) }))} />
        <KirimTeks sebut="pesan" teks={pesan} onJadi={onJadi} />
      </section>
      <section>
        <h2>Memakai pesannya</h2>
        <p>Di HP yang baru, atau di HP ini kalau kemajuannya hilang:</p>
        <ol>
          <li>Buka Untai dari alamat yang sama.</li>
          <li>Salin seluruh pesan tadi.</li>
          <li>Buka Ayah Bunda, tekan Terima dari HP lain, lalu tempel.</li>
        </ol>
      </section>
    </main>
  )
}

type PropsTerima = {
  keluarga: Keluarga
  milik: Milik
  /** Menyimpan hasil gabungan. false kalau penyimpanan HP menolak. */
  onPakai: (g: Gabungan) => boolean
  onBeranda: () => void
  onKembali: () => void
}

export function Terima({ keluarga, milik, onPakai, onBeranda, onKembali }: PropsTerima) {
  const [teks, setTeks] = useState('')
  const [jadi, setJadi] = useState<Gabungan>()
  const [gagal, setGagal] = useState(false)
  const kode = useMemo(() => (teks.trim() ? bacaKode(teks) : undefined), [teks])
  const g = kode && 'anak' in kode ? gabung(keluarga, milik, kode.anak) : undefined

  if (jadi)
    return (
      <main className="ortu">
        <Atas judul="Kemajuan sudah pindah" keterangan="Kembali ke Ayah Bunda" onKembali={onKembali} />
        <section>
          <DaftarAnak isi={jadi.hasil.map((h) => ({ ...h, ket: ringkas(h.catatan) }))} />
          <p>Mulai sekarang pakai HP ini saja. Kemajuan di dua HP tidak tersambung, jadi latihan di HP lama tidak ikut tercatat di sini.</p>
          <p>Suara yang tersimpan tidak ikut pindah. Simpan lagi di Ayah Bunda kalau perlu dipakai tanpa internet.</p>
          <div className="aksi kiri"><button type="button" className="tombol utama" onClick={onBeranda}>Ke beranda</button></div>
        </section>
      </main>
    )
  return (
    <main className="ortu">
      <Atas judul="Terima dari HP lain" keterangan="Kembali ke Ayah Bunda" onKembali={onKembali} />
      <section>
        <p>Di HP lama, buka Ayah Bunda lalu tekan Kirim ke HP lain. Salin seluruh pesannya, kemudian tempel di sini.</p>
        <label>
          Pesan dari HP lama
          <textarea
            rows={5}
            value={teks}
            onChange={(e) => { setTeks(e.target.value); setGagal(false) }}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-invalid={!!kode && 'salah' in kode}
          />
        </label>
        <div aria-live="polite">
          {kode && 'salah' in kode && <p className="salah">{kode.salah}</p>}
          {gagal && <p className="salah">Penyimpanan HP ini penuh atau diblokir, jadi kemajuannya belum tersimpan. Kosongkan sedikit ruang, lalu coba lagi.</p>}
          {g && g.hasil.length > 0 && (
            <DaftarAnak
              isi={g.hasil.map((h) => ({
                ...h,
                ket: h.digabung ? `digabung dengan catatan ${h.nama} di HP ini, menjadi ${ringkas(h.catatan)}` : ringkas(h.catatan),
              }))}
            />
          )}
          {g && g.tidakMuat.length > 0 && <p className="salah">Tidak ikut: {g.tidakMuat.join(', ')}. HP ini sudah berisi {g.keluarga.daftar.length} anak.</p>}
        </div>
        {g && g.hasil.length > 0 && (
          <div className="aksi kiri">
            <button type="button" className="tombol utama" onClick={() => (onPakai(g) ? setJadi(g) : setGagal(true))}>Pakai kemajuan ini</button>
          </div>
        )}
      </section>
    </main>
  )
}
