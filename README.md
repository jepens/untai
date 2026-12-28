# Untai

Aplikasi web untuk menghafal surah pendek, untuk anak 5-9 tahun: 15 surah, 4 permainan, tokoh hewan dan manusia, jadwal murojaah, taman hadiah 3D, laporan pekanan untuk orang tua, sampai enam anak dalam satu HP, kemajuan yang bisa dicadangkan dan dipindah ke HP lain, dan panduan bergambar yang tampil setiap kali dibuka. Dibuka lewat browser di HP, tablet, atau laptop, tanpa memasang apa pun.

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Buka di komputer ini |
| `npm run hp` | Buka juga dari HP di Wi-Fi yang sama (pakai alamat "Network") |
| `npm test` | Tes aturan permainan, jadwal murojaah, kalender, daftar anak, pindah HP, pengingat cadangan, hadiah, laporan, data, serta bentuk dan letak isi taman 3D |
| `npm run uji` | Uji di Chrome sungguhan, sekitar 2 menit (butuh Chrome dan internet) |
| `npm run build` | Buat versi siap pasang di folder `dist` |
| `npm run paket` | Buat `untai-easypanel.zip`, kalau ingin memasang tanpa GitHub |
| `npm run data -- 114` | Ambil dan cocokkan teks surah nomor 114 |
| `npm run lembar` | Buat ulang `docs/lembar-periksa-ustadz.pdf` (butuh Chrome atau Edge) |
| `npm run gambar` | Foto ulang taman 3D untuk halaman Panduan, kalau taman atau hiasannya berubah (butuh Chrome) |
| `npm run panduan` | Buat ulang gambar panduan memasang ikon di `docs/uji-keluarga` (butuh Chrome atau Edge) |

## Letak kode

| Tempat | Isi |
|---|---|
| `src/data` | Teks surah dan urutannya |
| `src/game` | Aturan permainan, jadwal murojaah, kalender, daftar anak, kode pindah HP, pengingat cadangan, suara ayat (`suara.ts`), efek suara (`efek.ts`), hadiah (`taman.ts`), catatan harian, laporan, dan penyimpanan |
| `src/tokoh` | Gambar semua tokoh, dunia, dan hiasan. `teman.ts` menentukan hewan untuk tiap surah, `warna.ts` menentukan warna dunianya, `letak.ts` menentukan letak hiasan di taman 2D |
| `src/taman3d` | Taman 3D dengan Three.js, baru diunduh saat layar Taman dibuka. `hewan.ts` dan `hiasan.ts` berisi bentuknya, `letak.ts` letaknya, `panggung.ts` kamera, sentuhan, dan geraknya. HP yang tidak sanggup memakai taman 2D (`KebunDatar.tsx`) |
| `src/komponen` | Layar. `Panduan.tsx` berisi panduan untuk orang tua, dan `Cuplikan.tsx` gambarnya: potongan layar dari komponen aslinya, jadi ikut berubah kalau tampilannya berubah |
| `src/gambar` | Foto taman untuk halaman Panduan |
| `src/layar.ts` | Perpindahan layar dan tombol kembali |
| `src/sentuh.ts` | Gambar yang melompat dan berbunyi saat disentuh |
| `src/bagikan.ts` | Menu berbagi dan papan klip |
| `src/donasi.ts` | Link donasi. Selama kosong, bagian donasi di halaman Ayah Bunda tidak tampil di versi online |
| `src/pasang.ts` | Tombol untuk memasang ikon di layar utama |
| `uji` | Uji di Chrome dengan Playwright. `alat.mjs` berisi alat bersama, `jalankan.mjs` menjalankan semuanya |

## Uji di Chrome

`npm run uji` membangun aplikasinya, membukanya di Chrome, lalu memainkannya seperti anak dan orang tua. Jalankan setelah mengubah layar, gaya, atau suara.

| Uji | Yang diperiksa |
|---|---|
| `alur` | Latihan, setor, jadwal murojaah, tombol kembali, data yang rusak, dan donasi yang tidak boleh ada di layar anak |
| `anak` | Beberapa anak dalam satu HP, profil, dan kalender |
| `hadiah` | Hadiah, taman 2D, dan laporan pekanan |
| `taman3d` | Taman 3D: hadiah, sentuhan, malam, hemat baterai, dan kapan memakai taman 2D |
| `pindah` | Memindahkan kemajuan ke HP lain, pengingat cadangan, dan permintaan supaya browser menjaga datanya |
| `panduan` | Halaman Panduan: tampil setiap kali dibuka, pintu lainnya, daftar isi, dan nama tombol yang disebut harus ada di aplikasi |
| `luring` | Tanpa internet dan menyimpan suara, memakai suara asli |
| `hening` | Tidak ada efek suara selama ayat dibacakan |
| `tokoh` | Tidak ada yang bergerak selama ayat dibacakan atau menutupi teks ayat |
| `tenang` | Pengaturan "kurangi gerakan" di HP |
| `ukuran` | Semua ayat dan latihan di delapan ukuran layar |
| `beban` | Pemakaian prosesor saat didiamkan. Hanya mengukur, jadi tidak ikut `npm run uji` |

- Sebagian saja: `npm run uji -- alur anak`.
- Alamat lain, misalnya wadah Docker: isi variabel `URL_UJI`.
- Chrome di tempat lain: isi alamat berkasnya di variabel `CHROME`.

## Memasang di VPS (Easypanel)

Pertama kali:

1. Di Easypanel, buka proyek, pilih **New Service**, lalu **App**, dan beri nama `untai`.
2. Di **Source**, pilih **GitHub**. Isi repositori `jepens/untai`, branch `main`, dan Build Path `/`. Selama repositorinya publik, tidak perlu token.
3. Di **Build**, pilih **Dockerfile** dengan path `Dockerfile`.
4. Di **Domains**, tambahkan domainnya dengan port tujuan `80` dan nyalakan HTTPS (Let's Encrypt). Catatan DNS domain itu (jenis A) harus mengarah ke IP VPS.
5. Tekan **Deploy**.

Memperbarui: tekan **Deploy** lagi setelah kode barunya ada di GitHub. HP yang sudah pernah membuka Untai memakai versi baru setelah aplikasinya ditutup lalu dibuka lagi. Kemajuan anak tidak berubah.

- **Biarkan Auto Deploy mati**, supaya versi baru tidak muncul di HP keluarga sebelum sempat dicoba.
- **Jangan mengganti alamat setelah dibagikan.** Kemajuan anak tersimpan per alamat, jadi di alamat baru semuanya mulai dari kosong. Kemajuan lama hanya bisa dibawa lewat **Kirim ke HP lain** di halaman Ayah Bunda.
- Alamatnya harus `https`. Tanpa itu, membuka tanpa internet, menyimpan suara, dan memasang ikon tidak tersedia. Itu sebabnya ketiganya tidak jalan lewat `npm run hp`.
- Tidak ada database, variabel lingkungan, atau penyimpanan server yang perlu diatur atau dicadangkan.
- Tanpa GitHub: jalankan `npm run paket`, lalu di **Source** pilih **Upload** dan unggah `untai-easypanel.zip`.
