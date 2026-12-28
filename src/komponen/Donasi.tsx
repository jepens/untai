import { Kopi } from '../tokoh/Simbol'

/** Hanya untuk halaman Ayah Bunda. Jangan dipasang di layar anak, dan jangan membatasi isi aplikasi berdasarkan donasi. */
export function Donasi({ lewat, tautan }: { lewat: string; tautan: string }) {
  return (
    <section className="ajak-panduan">
      <Kopi />
      <div>
        <h2>Dukung Untai</h2>
        <p>Untai gratis dan tanpa iklan. Kalau terasa bermanfaat, Ayah Bunda boleh belikan kopi untuk tim pengembang. Tanpa donasi pun semua isinya tetap terbuka.</p>
        {tautan ? (
          <a className="tombol" href={tautan} target="_blank" rel="noopener noreferrer">Donasi lewat {lewat}</a>
        ) : (
          <>
            <button type="button" className="tombol" disabled>Donasi lewat {lewat}</button>
            <p><em>Contoh tampilan. Link-nya belum diisi, jadi bagian ini belum tampil di versi online.</em></p>
          </>
        )}
      </div>
    </section>
  )
}
