import { useSyncExternalStore } from 'react'

/** Chrome dan Edge menawarkan pemasangan lewat peristiwa ini. Safari dan Firefox tidak punya, jadi di sana langkahnya dijelaskan. */
type Tawaran = Event & { prompt: () => Promise<unknown> }
let tawaran: Tawaran | undefined
const pendengar = new Set<() => void>()
function ganti(t: Tawaran | undefined) {
  tawaran = t
  for (const p of pendengar) p()
}
// Didengarkan sejak aplikasi dimuat, karena peristiwanya muncul sebelum halaman Ayah Bunda dibuka.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  ganti(e as Tawaran)
})
window.addEventListener('appinstalled', () => ganti(undefined))

const terpasang = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

export function usePasang() {
  const t = useSyncExternalStore((p) => (pendengar.add(p), () => pendengar.delete(p)), () => tawaran)
  return { terpasang: terpasang(), pasang: t && (() => void t.prompt().finally(() => ganti(undefined))) }
}
