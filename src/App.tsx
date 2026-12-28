import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SURAH, cariSurah } from './data/daftar'
import { anakAktif, hapusAnak, tambahAnak, ubahAnak, warnaBulu, type Keluarga } from './game/anak'
import type { Latihan } from './game/latihan'
import { BATAS_SETOR, setorBelumIkut } from './game/cadangan'
import { bunyikan } from './game/efek'
import { hariIni, waktunya, type Hafalan } from './game/murojaah'
import { catatAyat, catatSetor } from './game/riwayat'
import {
  bacaCadangan, bacaKeluarga, bacaMurojaah, bacaSimpanan, hapusSimpanan, simpanCadangan, simpanGabungan, simpanKeluarga, simpanKemajuan, simpanMurojaah, simpanRiwayat, simpanTaman, simpanTerakhir,
  type Simpanan,
} from './game/simpanan'
import { kosongkah } from './game/pindah'
import { siapkanSuara } from './game/suara'
import { ambilHadiah, hadiahMenunggu, sisaAyat } from './game/taman'
import { jagaData } from './jaga'
import { Beranda } from './komponen/Beranda'
import { Kenalan } from './komponen/Kenalan'
import { LayarSurah } from './komponen/LayarSurah'
import { Main } from './komponen/Main'
import { Ortu } from './komponen/Ortu'
import { Panduan } from './komponen/Panduan'
import { PilihAnak } from './komponen/PilihAnak'
import { Kirim, Terima } from './komponen/Pindah'
import { Profil } from './komponen/Profil'
import { Selesai } from './komponen/Selesai'
import { Setoran } from './komponen/Setoran'
import { Taman } from './komponen/Taman'
import { Tirukan } from './komponen/Tirukan'
import { dibukaDiDepan, tandaiPembuka, useHari, useLayar, type Catatan } from './layar'
import { teman } from './tokoh/teman'

export default function App() {
  const [keluarga, setKeluarga] = useState<Keluarga>(bacaKeluarga)
  const [simpanan, setSimpanan] = useState<Simpanan>(() => bacaSimpanan(keluarga.aktif))
  // Kalau anaknya lebih dari satu, aplikasi dibuka dengan bertanya dulu, supaya kemajuannya tidak tercatat ke saudaranya.
  const { layar, buka, kembali, pulang } = useLayar(keluarga.daftar.length > 1 ? 'anak' : 'beranda')
  const [panduanDulu, setPanduanDulu] = useState(dibukaDiDepan)
  const [cadangan, setCadangan] = useState(bacaCadangan)
  const hari = useHari()
  const catatan = useRef<Catatan[]>([])
  const nomor = 'surah' in layar ? layar.surah : null

  // Tiap layar mulai dari atas. Kecuali yang pertama: kalau halamannya dimuat ulang, browser mengembalikan tempat membaca yang tadi.
  const tampil = useRef({ layar, panduanDulu })
  useLayoutEffect(() => {
    if (tampil.current.layar === layar && tampil.current.panduanDulu === panduanDulu) return
    tampil.current = { layar, panduanDulu }
    window.scrollTo(0, 0)
  }, [layar, panduanDulu])

  useEffect(() => {
    if (nomor) void siapkanSuara(nomor)
  }, [nomor])

  const aktif = anakAktif(keluarga)
  useLayoutEffect(() => {
    for (const [nama, warna] of Object.entries(warnaBulu(aktif.bulu))) document.documentElement.style.setProperty(nama, warna)
  }, [aktif.bulu])

  function gantiKeluarga(baru: Keluarga) {
    setKeluarga(baru)
    simpanKeluarga(baru)
    if (baru.aktif !== keluarga.aktif) setSimpanan(bacaSimpanan(baru.aktif))
  }
  const pilihAnak = (id: number) => gantiKeluarga({ ...keluarga, aktif: id })

  function lewatiPanduan() {
    setPanduanDulu(false)
    tandaiPembuka(false)
  }
  // Orang tua membaca dan menyiapkan HP dulu, baru anak memilih tokoh. Ikon di iPhone juga harus dipasang sebelum itu.
  if (panduanDulu && (layar.nama === 'beranda' || layar.nama === 'anak'))
    return <Panduan key="pembuka" anak={aktif} onOrtu={() => buka({ nama: 'ortu' })} onMain={lewatiPanduan} />

  if (layar.nama === 'anak') {
    const ditunggu = keluarga.daftar
      .filter((a) => {
        const murojaah = a.id === aktif.id ? simpanan.murojaah : bacaMurojaah(a.id)
        return SURAH.some((s) => waktunya(murojaah[s.nomor], hari))
      })
      .map((a) => a.id)
    return <PilihAnak keluarga={keluarga} ditunggu={ditunggu} onPilih={(id) => { bunyikan('kicau'); pilihAnak(id); pulang() }} />
  }
  if (layar.nama === 'profil') {
    // Anaknya bisa sudah dihapus kalau layar ini dibuka lagi dari riwayat.
    const id = keluarga.daftar.find((a) => a.id === layar.id)?.id
    return (
      <Profil
        key={id ?? 'baru'}
        keluarga={keluarga}
        id={id}
        onSimpan={(nama, bulu, rupa) => {
          gantiKeluarga(id ? ubahAnak(keluarga, id, nama, bulu, rupa) : tambahAnak(keluarga, nama, bulu, rupa))
          kembali()
        }}
        onHapus={() => {
          hapusSimpanan(id!)
          gantiKeluarga(hapusAnak(keluarga, id!))
          kembali()
        }}
        onKembali={kembali}
      />
    )
  }
  const milik = (id: number) => (id === aktif.id ? simpanan : bacaSimpanan(id))
  if (layar.nama === 'kirim') return <Kirim keluarga={keluarga} milik={milik} hari={hari} onJadi={() => { setCadangan(hariIni()); simpanCadangan(hariIni()) }} onKembali={kembali} />
  const pengingat = () => {
    const semua = keluarga.daftar.map((a) => milik(a.id))
    const belumIkut = setorBelumIkut(semua.map((s) => s.riwayat), cadangan, hari)
    return { belumIkut, ingatkan: belumIkut >= BATAS_SETOR && !semua.every(kosongkah) }
  }
  if (layar.nama === 'terima')
    return (
      <Terima
        keluarga={keluarga}
        milik={milik}
        onPakai={(g) => {
          if (!simpanGabungan(g)) return false
          setKeluarga(g.keluarga)
          setSimpanan(bacaSimpanan(g.keluarga.aktif))
          return true
        }}
        onBeranda={() => { lewatiPanduan(); pulang() }}
        onKembali={kembali}
      />
    )
  if (layar.nama === 'ortu')
    return (
      <Ortu
        keluarga={keluarga}
        simpanan={simpanan}
        hari={hari}
        cadangan={cadangan}
        {...pengingat()}
        onPilih={pilihAnak}
        onProfil={(id) => buka({ nama: 'profil', id })}
        onKirim={() => buka({ nama: 'kirim' })}
        onTerima={() => buka({ nama: 'terima' })}
        onPanduan={() => buka({ nama: 'panduan', dariOrtu: true })}
        onKembali={kembali}
      />
    )
  if (layar.nama === 'panduan')
    return <Panduan anak={aktif} onOrtu={() => (layar.dariOrtu ? kembali() : buka({ nama: 'ortu' }, 'ganti'))} onMain={() => { lewatiPanduan(); pulang() }} onKembali={kembali} />
  const kePanduan = () => buka({ nama: 'panduan', dariOrtu: false })
  const hadiah = {
    menunggu: hadiahMenunggu(simpanan.riwayat, simpanan.taman),
    sisa: sisaAyat(simpanan.riwayat, simpanan.taman, hari),
    onTaman: () => buka({ nama: 'taman' }),
  }
  if (layar.nama === 'taman' && aktif.rupa)
    return (
      <Taman
        key={aktif.id}
        anak={aktif}
        simpanan={simpanan}
        hari={hari}
        onPilih={(n) => {
          const jadi = ambilHadiah(simpanan.riwayat, simpanan.taman, n)
          if (!jadi) return
          setSimpanan({ ...simpanan, ...jadi })
          simpanTaman(aktif.id, jadi.taman)
          simpanRiwayat(aktif.id, jadi.riwayat)
        }}
        onMain={pulang}
        onKembali={kembali}
      />
    )
  const surah = nomor && cariSurah(nomor)
  if (layar.nama === 'beranda' || !surah) {
    if (!aktif.rupa) return <Kenalan anak={aktif} onPanduan={kePanduan} onPilih={(rupa) => { bunyikan('kicau'); gantiKeluarga(ubahAnak(keluarga, aktif.id, aktif.nama, aktif.bulu, rupa)) }} />
    return (
      <Beranda
        anak={aktif}
        bersaudara={keluarga.daftar.length > 1}
        simpanan={simpanan}
        hari={hari}
        hadiah={hadiah.menunggu}
        ingatkan={pengingat().ingatkan}
        onTaman={hadiah.onTaman}
        onSurah={(n) => { bunyikan(teman(n).siapa); buka({ nama: 'surah', surah: n }) }}
        onSetoran={(n) => buka({ nama: 'setoran', surah: n, dariSurah: false })}
        onAnak={() => buka({ nama: 'anak' })}
        onOrtu={() => buka({ nama: 'ortu' })}
        onPanduan={kePanduan}
      />
    )
  }

  const kemajuan = simpanan.kemajuan[surah.nomor] ?? {}

  function mulai(latihan: Latihan, dari: number, cara: 'baru' | 'ganti' = 'baru') {
    jagaData()
    catatan.current = []
    const terakhir = { surah: nomor!, latihan }
    setSimpanan({ ...simpanan, terakhir })
    simpanTerakhir(aktif.id, terakhir)
    buka({ nama: 'main', surah: nomor!, latihan, dari, ke: Date.now() }, cara)
  }

  function catatHafalan(h: Hafalan | undefined, lancar: boolean | undefined) {
    jagaData()
    const murojaah = { ...simpanan.murojaah }
    if (h) murojaah[nomor!] = h
    else delete murojaah[nomor!]
    const riwayat = catatSetor(simpanan.riwayat, hariIni(), nomor!, lancar)
    setSimpanan({ ...simpanan, murojaah, riwayat })
    simpanMurojaah(aktif.id, murojaah)
    simpanRiwayat(aktif.id, riwayat)
  }

  if (layar.nama === 'main') {
    const { latihan, dari, ke } = layar
    const umum = {
      surah,
      dari,
      onKembali: kembali,
      onAyatJadi: (c: Catatan) => {
        catatan.current = [...catatan.current, c]
        const baru = { ...kemajuan, [latihan]: { ...kemajuan[latihan], [c.ayat]: c.hasil } }
        const riwayat = catatAyat(simpanan.riwayat, hariIni(), c.hasil, c.detik)
        setSimpanan({ ...simpanan, kemajuan: { ...simpanan.kemajuan, [surah.nomor]: baru }, riwayat })
        simpanKemajuan(aktif.id, surah.nomor, baru)
        simpanRiwayat(aktif.id, riwayat)
      },
      onSelesai: () => {
        bunyikan('selesai')
        bunyikan(teman(surah.nomor).siapa, 0.95)
        buka({ nama: 'selesai', surah: surah.nomor, latihan, catatan: catatan.current }, 'ganti')
      },
    }
    return latihan === 'tirukan' ? <Tirukan key={ke} {...umum} /> : <Main key={ke} latihan={latihan} {...umum} />
  }
  if (layar.nama === 'selesai')
    return (
      <Selesai
        anak={aktif}
        surah={surah}
        latihan={layar.latihan}
        catatan={layar.catatan}
        hadiah={hadiah}
        onLatihan={(l) => mulai(l, 0, 'ganti')}
        onSetoran={() => buka({ nama: 'setoran', surah: surah.nomor, dariSurah: true }, 'ganti')}
        onKembali={kembali}
      />
    )
  if (layar.nama === 'setoran')
    return (
      <Setoran
        key={surah.nomor}
        surah={surah}
        hafalan={simpanan.murojaah[surah.nomor]}
        hari={hari}
        anak={aktif}
        nilaiTadi={simpanan.riwayat[hari]?.setor?.[surah.nomor]}
        hadiah={hadiah}
        onCatat={catatHafalan}
        onLatihan={() => (layar.dariSurah ? kembali() : buka({ nama: 'surah', surah: surah.nomor }, 'ganti'))}
        onKembali={kembali}
      />
    )
  return (
    <LayarSurah
      key={surah.nomor}
      surah={surah}
      kemajuan={kemajuan}
      dihuni={!!simpanan.murojaah[surah.nomor]}
      terakhir={simpanan.terakhir?.surah === surah.nomor ? simpanan.terakhir.latihan : undefined}
      onMulai={mulai}
      onSetoran={() => buka({ nama: 'setoran', surah: surah.nomor, dariSurah: true })}
      onKembali={kembali}
    />
  )
}
