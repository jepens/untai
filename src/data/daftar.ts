import type { Surah } from '../game/susun'
import s1 from './surah/1.json'
import s101 from './surah/101.json'
import s102 from './surah/102.json'
import s103 from './surah/103.json'
import s104 from './surah/104.json'
import s105 from './surah/105.json'
import s106 from './surah/106.json'
import s107 from './surah/107.json'
import s108 from './surah/108.json'
import s109 from './surah/109.json'
import s110 from './surah/110.json'
import s111 from './surah/111.json'
import s112 from './surah/112.json'
import s113 from './surah/113.json'
import s114 from './surah/114.json'

/** Urutan belajar: Al-Fatihah, lalu dari belakang Juz 30. */
export const SURAH: Surah[] = [s1, s114, s113, s112, s111, s110, s109, s108, s107, s106, s105, s104, s103, s102, s101]

export const cariSurah = (nomor: number) => SURAH.find((s) => s.nomor === nomor)

/** Diambil dari Al-Fatihah ayat 1, supaya tidak ada teks Arab yang diketik tangan. */
export const BASMALAH = s1.ayat[0].kata
