import type { ReactNode } from 'react'

/** Bintang kecil yang menyala satu per satu. */
export const Bintang = ({ jumlah, sudah }: { jumlah: number; sudah: number }) => (
  <span className="bintang-ayat" aria-hidden="true">
    {Array.from({ length: jumlah }, (_, i) => (
      <svg key={i} viewBox="0 0 24 24" className={i < sudah ? 'sudah' : undefined}><path d="m12 2.500 2.900 6.200 6.700.8-5 4.600 1.300 6.700-5.900-3.300-5.900 3.300 1.300-6.700-5-4.600 6.700-.8z" /></svg>
    ))}
  </span>
)

type Props = {
  judul: string
  keterangan: string
  /** Kosong: layar pembuka, tidak ada tempat untuk kembali. */
  onKembali?: () => void
  /** Bintang kecil di bawah judul: satu untuk tiap ayat yang dilatih, menyala kalau sudah lewat. */
  langkah?: { jumlah: number; sudah: number }
  children?: ReactNode
}

export function Atas({ judul, keterangan, onKembali, langkah, children }: Props) {
  return (
    <header className="atas">
      {onKembali && (
        <button type="button" className="kembali" onClick={onKembali} aria-label={keterangan}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
        </button>
      )}
      <div>
        <p>{judul}</p>
        {langkah && langkah.jumlah > 1 && <Bintang {...langkah} />}
        {children}
      </div>
    </header>
  )
}
