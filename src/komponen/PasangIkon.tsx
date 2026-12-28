import type { ReactNode } from 'react'
import { usePasang } from '../pasang'
import { Simbol } from '../tokoh/Simbol'

type Langkah = [gambar: Parameters<typeof Simbol>[0]['siapa'], teks: ReactNode]
const dariIkon: Langkah = ['untai', <>Mulai sekarang, buka Untai dari <b>ikonnya</b>.</>]
/** Langkahnya mengikuti panduan resmi Apple dan Google. Gambar di scripts/panduan-keluarga.mjs memakai urutan yang sama. */
const LANGKAH: { hp: string; kenal: RegExp; langkah: Langkah[] }[] = [
  {
    hp: 'iPhone dan iPad',
    kenal: /iPhone|iPad/,
    langkah: [
      ['peramban', <>Buka Untai di <b>Safari</b>.</>],
      ['bagikan', <>Ketuk <b>Bagikan</b>. Kalau tidak terlihat, ketuk dulu tombol menu di samping alamat.</>],
      ['tambah', <>Gulir ke bawah, lalu ketuk <b>Tambah ke Layar Utama</b>.</>],
      ['saklar', <>Nyalakan <b>Buka sebagai App Web</b>, lalu ketuk <b>Tambah</b>.</>],
      dariIkon,
    ],
  },
  {
    hp: 'HP Android',
    kenal: /Android/,
    langkah: [
      ['peramban', <>Buka Untai di <b>Chrome</b>.</>],
      ['titik', <>Ketuk <b>titik tiga</b> di pojok kanan atas.</>],
      ['tambah', <>Ketuk <b>Instal</b> atau <b>Tambahkan ke layar utama</b>, lalu ikuti petunjuknya.</>],
      dariIkon,
    ],
  },
]

/** Memasang ikon di layar utama. Di iPhone ini penting: Safari bisa menghapus data situs yang lama tidak dibuka. */
export function PasangIkon() {
  const { terpasang, pasang } = usePasang()
  if (terpasang) return <p>Untai sudah terpasang di layar utama HP ini.</p>
  // Langkah untuk HP ini langsung terbuka. Kalau HP-nya tidak dikenali, keduanya terbuka.
  const dikenal = LANGKAH.some((l) => l.kenal.test(navigator.userAgent))
  return (
    <>
      <p>Pasang ikon Untai di layar utama, supaya bisa dibuka seperti aplikasi biasa dan kemajuannya lebih aman tersimpan.</p>
      {pasang ? (
        <div className="aksi kiri"><button type="button" className="tombol utama" onClick={pasang}>Pasang Untai</button></div>
      ) : (
        <>
          {LANGKAH.map((l) => (
            <details key={l.hp} className="lipat" open={!dikenal || l.kenal.test(navigator.userAgent)}>
              <summary>{l.hp}</summary>
              <ol className="langkah-gambar">
                {l.langkah.map(([gambar, teks], i) => <li key={i}><Simbol siapa={gambar} /><span>{teks}</span></li>)}
              </ol>
            </details>
          ))}
          <p>Di iPhone, pasang ikonnya sebelum anak mulai bermain, karena kemajuan di Safari bisa tidak ikut. Kalau sudah terlanjur, bawa lewat bagian Cadangan dan pindah HP di halaman Ayah Bunda.</p>
        </>
      )}
    </>
  )
}
