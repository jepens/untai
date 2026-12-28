import { useCallback, useEffect, useState } from 'react'
import { cariSurah } from './data/daftar'
import { bagian, URUTAN, type Latihan } from './game/latihan'
import { hariIni } from './game/murojaah'
import type { Hasil } from './game/susun'

export type Catatan = { ayat: number; hasil: Hasil; salah: number; bantuan: number; detik: number }

export type Layar =
  | { nama: 'beranda' }
  | { nama: 'ortu' }
  | { nama: 'anak' }
  | { nama: 'taman' }
  /** dariOrtu: halaman Ayah Bunda ada tepat di bawah layar ini dalam riwayat. */
  | { nama: 'panduan'; dariOrtu: boolean }
  /** Memindahkan kemajuan ke HP lain, atau menerimanya. */
  | { nama: 'kirim' }
  | { nama: 'terima' }
  /** Tanpa id: menambah anak baru. */
  | { nama: 'profil'; id?: number }
  | { nama: 'surah'; surah: number }
  /** dariSurah: layar surahnya ada tepat di bawah layar ini dalam riwayat. */
  | { nama: 'setoran'; surah: number; dariSurah: boolean }
  /** dari: urutan soal pertama. ke: pembeda, supaya "Ulangi" memulai layar baru. */
  | { nama: 'main'; surah: number; latihan: Latihan; dari: number; ke: number }
  | { nama: 'selesai'; surah: number; latihan: Latihan; catatan: Catatan[] }

const BERANDA: Layar = { nama: 'beranda' }
const TANPA_SURAH: string[] = ['beranda', 'ortu', 'anak', 'taman', 'panduan', 'profil', 'kirim', 'terima'] satisfies Layar['nama'][]
/** Banyaknya layar di bawah layar ini dalam riwayat. */
const dalam = () => Number(history.state?.dalam) || 0

/**
 * Panduan pembuka dan beranda memakai tempat yang sama di riwayat, padahal isinya berbeda. Saat halaman dimuat ulang,
 * browser mengembalikan posisi gulir yang lama. Itu hanya benar kalau isinya masih yang tadi.
 */
export function tandaiPembuka(pembuka: boolean) {
  if (!!history.state?.pembuka !== pembuka) {
    history.scrollRestoration = 'manual'
    // Begitu isinya digulir, posisinya milik isi yang sekarang.
    addEventListener('scroll', () => { history.scrollRestoration = 'auto' }, { once: true })
  }
  history.replaceState({ ...history.state, pembuka }, '')
}

/** Riwayat browser bisa berisi layar dari versi aplikasi yang lama, jadi isinya diperiksa dulu. */
function bacaRiwayat(awal: Layar): Layar {
  const l = history.state as Layar | null
  if (!l || typeof l !== 'object') return awal
  if (l.nama !== 'surah' && l.nama !== 'setoran' && l.nama !== 'main' && l.nama !== 'selesai') return TANPA_SURAH.includes(l.nama) ? l : awal
  const surah = cariSurah(l.surah)
  if (!surah) return BERANDA
  if (l.nama === 'surah' || l.nama === 'setoran') return l
  if (!URUTAN.includes(l.latihan)) return BERANDA
  if (l.nama === 'main' && bagian(surah, l.latihan)[l.dari] !== undefined) return l
  if (l.nama === 'selesai' && Array.isArray(l.catatan) && l.catatan.length) return l
  return BERANDA
}

/**
 * Panduan tampil setiap kali aplikasi dibuka di halaman depannya. Kalau halamannya dimuat ulang di tengah permainan,
 * anak tetap di permainannya, dan tidak bertemu panduan lagi saat pulang.
 */
export const dibukaDiDepan = () => ['beranda', 'anak'].includes(bacaRiwayat(BERANDA).nama)

/** Layar disimpan di riwayat browser, jadi tombol kembali HP berjalan seperti biasa. */
export function useLayar(awal: Layar['nama'] & ('beranda' | 'anak')) {
  const [layar, setLayar] = useState<Layar>(() => bacaRiwayat({ nama: awal }))
  useEffect(() => {
    const pulih = () => setLayar(bacaRiwayat(BERANDA))
    window.addEventListener('popstate', pulih)
    return () => window.removeEventListener('popstate', pulih)
  }, [])
  const buka = useCallback((l: Layar, cara: 'baru' | 'ganti' = 'baru') => {
    if (cara === 'ganti') history.replaceState({ ...l, dalam: dalam() }, '')
    else history.pushState({ ...l, dalam: dalam() + 1 }, '')
    setLayar(l)
  }, [])
  const kembali = useCallback(() => history.back(), [])
  /** Ke beranda dari layar mana pun, tanpa menyisakan layar lama di belakang tombol kembali. */
  const pulang = useCallback(() => {
    const n = dalam()
    if (n) history.go(-n)
    else buka(BERANDA, 'ganti')
  }, [buka])
  return { layar, buka, kembali, pulang }
}

/** Tanggal hari ini, diperbarui saat aplikasi dibuka lagi. Halamannya bisa tetap terbuka di latar belakang berhari-hari. */
export function useHari() {
  const [hari, setHari] = useState(() => hariIni())
  useEffect(() => {
    const cek = () => setHari(hariIni())
    document.addEventListener('visibilitychange', cek)
    window.addEventListener('focus', cek)
    return () => {
      document.removeEventListener('visibilitychange', cek)
      window.removeEventListener('focus', cek)
    }
  }, [])
  return hari
}
