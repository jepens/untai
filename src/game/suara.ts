import { useCallback, useEffect, useState } from 'react'
import { SURAH } from '../data/daftar'
import { lepasEfek, tahanEfek } from './efek'

/**
 * Sumber suara sementara: Mahmoud Khalil Al-Husary (gaya pengajaran, tempo pelan), milik Quran Foundation.
 * Ketentuannya: berkas tidak boleh ikut dibundel di aplikasi, boleh disimpan di perangkat kalau pengguna memintanya,
 * dan sumbernya harus disebutkan. Saat rekaman sendiri sudah ada, ganti QARI dan alamatSuara.
 */
export const QARI = 'Mahmoud Khalil Al-Husary (Muallim), lewat Quran Foundation'
const tiga = (n: number) => String(n).padStart(3, '0')
const alamatSuara = (surah: number, ayat: number) =>
  `https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/${tiga(surah)}${tiga(ayat)}.mp3`

const alamatSurah = (nomor: number) => SURAH.find((s) => s.nomor === nomor)?.ayat.map((a) => alamatSuara(nomor, a.nomor)) ?? []
const SEMUA = SURAH.flatMap((s) => alamatSurah(s.nomor))
export const JUMLAH_SUARA = SEMUA.length
export const UKURAN_SUARA = '12 MB'

// ---- Simpanan suara di perangkat ----

const GUDANG = 'untai-suara-1'
/** Browser hanya menyediakan simpanan ini di aplikasi terpasang dan alamat https. */
export const bisaSimpan = 'caches' in globalThis

export async function suaraTersimpan(): Promise<number> {
  if (!bisaSimpan) return 0
  return (await (await caches.open(GUDANG)).keys()).length
}

/** Mengunduh suara yang belum ada. Yang gagal dilewati, jadi tinggal diulang untuk melengkapi. */
export async function simpanSuara(saatMaju: (tersimpan: number) => void): Promise<number> {
  const gudang = await caches.open(GUDANG)
  const sudah = new Set((await gudang.keys()).map((r) => r.url))
  const antre = SEMUA.filter((a) => !sudah.has(a))
  let jumlah = SEMUA.length - antre.length
  saatMaju(jumlah)
  const pekerja = async () => {
    for (let a = antre.shift(); a; a = antre.shift()) {
      try {
        const r = await fetch(a)
        if (!r.ok) continue
        await gudang.put(a, r)
        saatMaju(++jumlah)
      } catch {
        // Internet putus atau ruang habis: berkas ini dilewati.
      }
    }
  }
  await Promise.all([pekerja(), pekerja(), pekerja(), pekerja()])
  lupakanSiap()
  return jumlah
}

export async function hapusSuara() {
  await caches.delete(GUDANG)
  lupakanSiap()
}

// ---- Suara satu surah disiapkan lebih dulu, supaya tombol langsung berbunyi ----

let siap: { surah: number; alamat: Map<string, string>; janji: Promise<void>; selesai: boolean } | null = null

function lupakanSiap() {
  siap?.alamat.forEach((u) => URL.revokeObjectURL(u))
  siap = null
}

export function siapkanSuara(surah: number): Promise<void> {
  if (siap?.surah === surah) return siap.janji
  lupakanSiap()
  const ini = { surah, alamat: new Map<string, string>(), janji: Promise.resolve(), selesai: !bisaSimpan }
  siap = ini
  if (!bisaSimpan) return ini.janji
  ini.janji = (async () => {
    try {
      const gudang = await caches.open(GUDANG)
      for (const a of alamatSurah(surah)) {
        const isi = await (await gudang.match(a))?.blob()
        if (siap !== ini) return
        if (isi) ini.alamat.set(a, URL.createObjectURL(isi))
      }
    } catch {
      // Simpanan tidak bisa dibaca: suara diputar dari internet.
    }
    ini.selesai = true
  })()
  return ini.janji
}

// ---- Pemutar ----

export type StatusSuara = 'diam' | 'memuat' | 'main' | 'gagal'

/** Satu elemen untuk seluruh aplikasi. iPhone hanya mengizinkan putar otomatis pada elemen yang sudah pernah diputar lewat ketukan. */
const pemutar = typeof Audio === 'undefined' ? null : new Audio()
/** Naik setiap kali diputar atau dihentikan, supaya janji dari permintaan lama diabaikan. */
let giliran = 0

export function useSuara() {
  const [status, setStatus] = useState<StatusSuara>('diam')

  const henti = useCallback(() => {
    giliran++
    pemutar?.pause()
    lepasEfek()
    setStatus('diam')
  }, [])

  const putar = useCallback((surah: number, ayat: number) => {
    if (!pemutar) return
    const ini = ++giliran
    pemutar.pause()
    tahanEfek()
    setStatus('memuat')
    const main = () => {
      if (ini !== giliran) return
      const asal = alamatSuara(surah, ayat)
      pemutar.src = siap?.alamat.get(asal) ?? asal
      pemutar.play().catch((e: DOMException) => {
        // NotAllowedError: browser menunggu ketukan dulu. Itu bukan gangguan, cukup tampilkan tombol Dengarkan.
        if (ini !== giliran) return
        lepasEfek()
        setStatus(e.name === 'NotAllowedError' ? 'diam' : 'gagal')
      })
    }
    // Kalau sudah siap, langsung diputar di dalam ketukan yang sama. Safari menolak kalau ada jeda.
    const janji = siapkanSuara(surah)
    if (siap?.selesai) main()
    else void janji.then(main)
  }, [])

  useEffect(() => {
    if (!pemutar) return
    const main = () => setStatus('main')
    const habis = () => { lepasEfek(); setStatus('diam') }
    const gagal = () => { lepasEfek(); setStatus('gagal') }
    pemutar.addEventListener('playing', main)
    pemutar.addEventListener('ended', habis)
    pemutar.addEventListener('error', gagal)
    return () => {
      giliran++
      pemutar.pause()
      lepasEfek()
      pemutar.removeEventListener('playing', main)
      pemutar.removeEventListener('ended', habis)
      pemutar.removeEventListener('error', gagal)
    }
  }, [])

  return { status, putar, henti }
}
