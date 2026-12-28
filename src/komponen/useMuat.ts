import { useLayoutEffect, useRef } from 'react'

const TERKECIL = 3

/**
 * Mengecilkan manik dan keping bertahap (data-padat 0 sampai 3 di gaya.css) sampai seluruh permainan terlihat tanpa menggulir.
 * Diukur langsung karena panjang kata sangat beragam. Selama ayatnya sama, ukurannya tidak membesar lagi supaya tidak melompat-lompat.
 */
export function useMuat(ayat: string) {
  const wadah = useRef<HTMLElement>(null)
  const kini = useRef({ ayat: '', tingkat: 0 })

  useLayoutEffect(() => {
    const pas = (dari: number) => {
      for (let t = dari; t <= TERKECIL; t++) {
        wadah.current!.dataset.padat = String(t)
        kini.current = { ayat, tingkat: t }
        if (document.documentElement.scrollHeight <= window.innerHeight) return
      }
    }
    const ulang = () => pas(0)
    pas(kini.current.ayat === ayat ? kini.current.tingkat : 0)
    window.addEventListener('resize', ulang)
    document.fonts.addEventListener('loadingdone', ulang)
    return () => {
      window.removeEventListener('resize', ulang)
      document.fonts.removeEventListener('loadingdone', ulang)
    }
  })
  return wadah
}
