import { describe, expect, it } from 'vitest'
import data from '../data/surah/114.json'
import { SURAH, cariSurah } from '../data/daftar'
import { buatLengkapi, buatPutaran, buatSambung, hasilPutaran, intiKata, kembar, kerangka, mintaBantuan, pilihKeping, selesai, teksAyat, type Putaran, type Surah } from './susun'

const surah: Surah = data
const [ayat1, ayat2] = surah.ayat

/** Pengacak berbiji supaya hasil tes selalu sama. */
const berbiji = (biji: number) => () => {
  biji = (biji * 1664525 + 1013904223) % 4294967296
  return biji / 4294967296
}
const kepingBenar = (p: Putaran) => p.keping.find((k) => !k.terpakai && intiKata(k.teks) === intiKata(p.target[p.posisi]))!
const kepingSalah = (p: Putaran) => p.keping.find((k) => !k.terpakai && intiKata(k.teks) !== intiKata(p.target[p.posisi]))!

describe('data surah', () => {
  it('berisi 15 surah dengan jumlah ayat yang benar', () => {
    expect(SURAH.map((s) => [s.nomor, s.ayat.length])).toEqual([
      [1, 7], [114, 6], [113, 5], [112, 4], [111, 5], [110, 3], [109, 6], [108, 3], [107, 7], [106, 4], [105, 5],
      [104, 9], [103, 3], [102, 8], [101, 11],
    ])
  })
  it('bernomor urut, punya arti, dan tidak menjadikan tanda waqaf atau rukuk sebagai kata', () => {
    for (const s of SURAH) {
      expect(s.ayat.map((a) => a.nomor)).toEqual(s.ayat.map((_, i) => i + 1))
      for (const a of s.ayat) {
        expect(a.arti.length).toBeGreaterThan(3)
        expect(a.kata.length).toBeGreaterThan(0)
        for (const k of a.kata) expect(k.teks).toMatch(/[\u0621-\u063A\u0641-\u064A]/)
        // Tanda waqaf di awal kata berarti milik kata sebelumnya (dulu terjadi di Al-Lahab 4).
        for (const k of a.kata) expect(k.teks).not.toMatch(/^\p{M}/u)
      }
    }
  })
  it('nun kecil di awal ayat disimpan terpisah dari katanya, dan hanya ada di Al-Humazah 2', () => {
    const berawal = SURAH.flatMap((s) => s.ayat.flatMap((a) => a.kata.flatMap((k, i) => (k.awal ? [[s.nomor, a.nomor, i, k.awal]] : []))))
    expect(berawal).toEqual([[104, 2, 0, '\u06E8']])
  })
})

/** Menjalankan f untuk setiap ayat di semua surah, dengan beberapa acakan. */
const semuaAyat = (f: (s: Surah, indeks: number, acak: () => number) => void) => {
  for (const s of SURAH) s.ayat.forEach((_, i) => { for (let b = 0; b < 25; b++) f(s, i, berbiji(b * 977 + i)) })
}
const bisaTuntas = (p: Putaran) => {
  while (!selesai(p)) p = pilihKeping(p, kepingBenar(p).id).putaran
  return hasilPutaran(p) === 'mandiri'
}

describe('semua surah', () => {
  it('Susun selalu bisa diselesaikan dan pengecohnya tidak pernah mirip kata ayat itu', () => {
    semuaAyat((s, i, acak) => {
      const p = buatPutaran(s, s.ayat[i], 'hafalan', acak)
      const mirip = p.target.map(kerangka)
      expect(p.keping).toHaveLength(p.target.length + 2)
      expect(p.keping.filter((k) => !mirip.includes(kerangka(k.teks)))).toHaveLength(2)
      expect(bisaTuntas(p)).toBe(true)
    })
  })
  it('Lengkapi menghilangkan 1-3 kata, menyisakan yang lain, dan selalu bisa diselesaikan', () => {
    semuaAyat((s, i, acak) => {
      const kata = s.ayat[i].kata
      const p = buatLengkapi(s, s.ayat[i], acak)
      expect(p.lubang.length).toBeGreaterThanOrEqual(1)
      // Ayat satu kata (Al-'Asr 1, Al-Qari'ah 1) tidak punya kata lain untuk disisakan.
      if (kata.length > 1) expect(p.lubang.length).toBeLessThan(kata.length)
      expect(p.lubang).toEqual([...new Set(p.lubang)].sort((a, b) => a - b))
      expect(p.target).toEqual(p.lubang.map((l) => kata[l].teks))
      expect(p.keping).toHaveLength(p.target.length + 2)
      expect(bisaTuntas(p)).toBe(true)
    })
  })
  it('Sambung selalu memberi tiga pilihan berbeda dan tepat satu yang benar', () => {
    const lain = SURAH.flatMap((s) => s.ayat)
    semuaAyat((s, i, acak) => {
      if (i === s.ayat.length - 1) return
      const p = buatSambung(s, i, lain.filter((a) => !s.ayat.includes(a)), acak)
      expect(new Set(p.keping.map((k) => intiKata(k.teks))).size).toBe(3)
      expect(p.target).toEqual([teksAyat(s.ayat[i + 1])])
      // Tidak ada pengecoh yang juga merupakan sambungan sah dari bunyi ayat yang sama.
      const sah = s.ayat.slice(1).filter((_, j) => intiKata(teksAyat(s.ayat[j])) === intiKata(teksAyat(s.ayat[i]))).map((a) => intiKata(teksAyat(a)))
      expect(p.keping.filter((k) => sah.includes(intiKata(k.teks)))).toHaveLength(1)
      expect(bisaTuntas(p)).toBe(true)
    })
  })
  it('Sambung tidak menawarkan ayat yang hampir kembar dengan jawabannya, seperti At-Takasur 3 dan 4', () => {
    const [, , tiga, empat, lima] = cariSurah(102)!.ayat.map(teksAyat)
    expect([kembar(tiga, empat), kembar(empat, tiga), kembar(tiga, lima)]).toEqual([true, true, false])
    semuaAyat((s, i, acak) => {
      if (i === s.ayat.length - 1) return
      const p = buatSambung(s, i, SURAH.flatMap((x) => (x === s ? [] : x.ayat)), acak)
      for (const k of p.keping) if (k.teks !== p.target[0]) expect(kembar(k.teks, p.target[0])).toBe(false)
    })
  })
  it('Al-Kafirun ayat 3 tidak menawarkan ayat 6, karena ayat 3 dan 5 berbunyi sama', () => {
    const k = cariSurah(109)!
    for (let b = 0; b < 100; b++) expect(buatSambung(k, 2, [], berbiji(b)).keping.map((x) => x.teks)).not.toContain(teksAyat(k.ayat[5]))
  })
})

describe('buatPutaran', () => {
  it('selalu memuat semua kata ayat, di setiap ayat dan tahap', () => {
    for (const tahap of ['bayangan', 'hafalan'] as const)
      for (const a of surah.ayat)
        for (let b = 0; b < 50; b++) {
          const p = buatPutaran(surah, a, tahap, berbiji(b))
          for (const t of p.target) expect(p.keping.map((k) => k.teks)).toContain(t)
        }
  })
  it('memberi paling sedikit tiga pilihan pada ayat dua kata', () => {
    expect(buatPutaran(surah, ayat2, 'bayangan', berbiji(1)).keping).toHaveLength(3)
  })
  it('menambah dua pengecoh di tahap hafalan, dan pengecoh bukan kata ayat itu', () => {
    for (const a of surah.ayat)
      for (let b = 0; b < 50; b++) {
        const p = buatPutaran(surah, a, 'hafalan', berbiji(b))
        const inti = p.target.map(intiKata)
        expect(p.keping).toHaveLength(p.target.length + 2)
        expect(p.keping.filter((k) => !inti.includes(intiKata(k.teks)))).toHaveLength(2)
      }
  })
})

describe('pilihKeping', () => {
  it('menyelesaikan ayat bila semua pilihan benar', () => {
    let p = buatPutaran(surah, ayat1, 'hafalan', berbiji(3))
    while (!selesai(p)) p = pilihKeping(p, kepingBenar(p).id).putaran
    expect(p.posisi).toBe(4)
    expect(hasilPutaran(p)).toBe('mandiri')
  })
  it('tidak pernah memajukan untaian saat pilihan salah', () => {
    const p = buatPutaran(surah, ayat1, 'bayangan', berbiji(3))
    const { putaran, benar } = pilihKeping(p, kepingSalah(p).id)
    expect(benar).toBe(false)
    expect(putaran.posisi).toBe(0)
    expect(putaran.salah).toBe(1)
    expect(putaran.keping.every((k) => !k.terpakai)).toBe(true)
  })
  it('menunjukkan jawaban setelah dua kali salah di kata yang sama', () => {
    let p = buatPutaran(surah, ayat1, 'bayangan', berbiji(3))
    p = pilihKeping(p, kepingSalah(p).id).putaran
    expect(p.petunjuk).toBeNull()
    p = pilihKeping(p, kepingSalah(p).id).putaran
    expect(p.petunjuk).toBe(kepingBenar(p).id)
    p = pilihKeping(p, p.petunjuk!).putaran
    expect(p.petunjuk).toBeNull()
    expect(p.salahBeruntun).toBe(0)
  })
  it('mengabaikan keping yang sudah dipakai', () => {
    const awal = buatPutaran(surah, ayat1, 'bayangan', berbiji(3))
    const id = kepingBenar(awal).id
    const p = pilihKeping(awal, id).putaran
    expect(pilihKeping(p, id).putaran).toBe(p)
  })
  it('menganggap kata yang sama dengan tanda waqaf berbeda sebagai benar', () => {
    const p: Putaran = {
      ...buatPutaran(surah, ayat2, 'bayangan', berbiji(1)),
      target: ['النَّاسِۙ'],
      keping: [{ id: 0, teks: 'النَّاسِ', terpakai: false }],
    }
    expect(pilihKeping(p, 0).benar).toBe(true)
  })
})

describe('mintaBantuan', () => {
  it('dihitung sekali per kata dan membuat hasilnya dibantu', () => {
    let p = mintaBantuan(buatPutaran(surah, ayat1, 'hafalan', berbiji(5)))
    expect(p.petunjuk).toBe(kepingBenar(p).id)
    p = mintaBantuan(p)
    expect(p.jumlahBantuan).toBe(1)
    while (!selesai(p)) p = pilihKeping(p, kepingBenar(p).id).putaran
    expect(hasilPutaran(p)).toBe('dibantu')
  })
})
