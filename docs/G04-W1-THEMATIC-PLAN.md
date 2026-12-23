# G04 W1 — Thematic Plan & Academic Acceptance Record

**Status:** W1 automated acceptance candidate; exact-head CI required  
**Scope:** Matematika Kelas IV SD, Kurikulum Merdeka Fase B, G04-M01 sampai G04-M09  
**Canonical source:** `src/data/g04-course.ts` and `src/data/g04-m01-learning.ts`  
**Policy:** repository-controlled verification; no external reviewer/teacher approval dependency. Unresolved source claims remain explicitly `UNVERIFIED`.

## 1. Tujuan tematik lintas bab

Sembilan bab berada dalam satu dunia belajar, **Kota Numeria**. Murid berperan sebagai pemecah masalah muda yang membantu distrik kota menyelesaikan misi numerasi. Cerita berfungsi sebagai konteks untuk merepresentasikan konsep, mengambil keputusan, mencoba strategi, menerima umpan balik, dan mentransfer pemahaman. Cerita tidak boleh menambahkan prasyarat matematika yang tidak ada pada tujuan bab.

### Thematic map

| Bab | Tema/misi | Pemandu dan peran murid | Fokus konsep dan bukti belajar |
|---|---|---|---|
| G04-M01 | Operasi Arsip Rahasia: Buka Kode Kota Numeria | Nara; Codebreaker junior | Membaca/menulis bilangan sampai 10.000, nol penjaga posisi, nilai tempat, komposisi/dekomposisi, perbandingan dan estimasi kontekstual. Bukti: bacaan, representasi nilai tempat dan alasan perbandingan. |
| G04-M02 | Misi Gudang Numeria: Selamatkan Persediaan Kota! | Nara; pengelola gudang junior | Makna tambah/kurang, regrouping, strategi mental/tertulis, estimasi dan masalah satu/dua langkah. Bukti: model perubahan stok, prosedur nilai tempat dan pemeriksaan kewajaran. |
| G04-M03 | Pabrik Paket Numeria: Susun, Bagi, Kirim! | Dira; perancang lini paket | Kelompok sama banyak, array, perkalian, pembagian partitif/quotitif, relasi kali-bagi dan interpretasi sisa. Bukti: array, satuan hasil bagi dan keputusan atas sisa. |
| G04-M04 | Kota Numeria: Festival Pola dan Mesin Kelipatan | Bima; Pattern Engineer | Faktor sederhana, kelipatan, pola aditif dan nilai belum diketahui. Bukti: pasangan faktor, lompatan berulang, aturan pola dan substitusi. |
| G04-M05 | Studio Rasa Numeria: Resep, Potongan, dan 100 Kotak | Lila; Recipe Designer | Bagian sama besar, pecahan dengan keseluruhan/penyebut sama, pecahan senilai, model desimal dan persen per seratus. Bukti: strip/kisi dan alasan kesetaraan. |
| G04-M06 | Ekspedisi Kota Presisi: Ukur, Timbang, Bangun! | Raka; Field Measurer | Panjang cm/m, massa g/kg, estimasi luas dengan ubin persegi dan volume dengan kubus satuan. Bukti: pemilihan alat/satuan, konversi dan catatan ukur/estimasi. |
| G04-M07 | Studio Desain Numeria: Bangun Kota dari Bentuk! | Timo; Shape Architect | Klasifikasi bangun datar berdasarkan sifat, komposisi/dekomposisi dan retrieval visual bentuk ruang yang telah dikenal. Bukti: klasifikasi lintas orientasi dan komposisi valid. |
| G04-M08 | Detektif Data Numeria: Pecahkan Misteri dari Angka! | Sita; Data Detective | Tabel, diagram gambar/piktogram, diagram batang skala satu dan kesimpulan berbukti. Bukti: pembacaan legenda/skala dan klaim yang tidak melampaui data. |
| G04-M09 | Misi Besar Numeria: Selamatkan Festival Kota! | Nara dan pemandu distrik; Mission Planner | Integrasi minimal dua kompetensi yang sudah dipelajari, pemilahan informasi, pemilihan representasi, pemeriksaan dan komunikasi. Tidak ada konsep/prasyarat baru. |

## 2. Story bible dan aturan kesinambungan

1. **Dunia tetap:** Kota Numeria adalah kota belajar; distrik, gudang, pabrik, festival, studio, ekspedisi, arsitektur dan ruang redaksi adalah lokasi dari kota yang sama.
2. **Peran murid aktif:** murid mengamati, memilih representasi, mencoba strategi, menguji jawaban dan menjelaskan keputusan. Hindari narasi pasif yang hanya meminta murid menonton.
3. **Pemandu konsisten:** Nara menghubungkan arsip, gudang dan misi akhir; Dira, Bima, Lila, Raka, Timo dan Sita memandu domain masing-masing. Pemandu boleh muncul lintas bab hanya sebagai penghubung, bukan mengganti identitas bab.
4. **Satu fokus visual per layar:** gunakan label, simbol, satuan dan representasi matematika yang terbaca. Jangan mengandalkan warna sebagai satu-satunya pembeda.
5. **Representasi harus akurat:** jumlah titik/objek, array, potongan pecahan, skala, interval, ubin dan kubus harus benar secara matematis. Jangan membuat ilustrasi yang memberi kesan jumlah atau ukuran berbeda dari narasi.
6. **Umpan balik mengajarkan alasan:** jelaskan langkah, nilai tempat, satuan, model atau bukti; jangan hanya menampilkan benar/salah.
7. **M09 adalah klimaks integratif:** gunakan kembali alat representasi dari bab sebelumnya. Jangan memperkenalkan rumus baru, memaksa semua domain masuk ke satu soal, atau memberi skor berdasarkan kecepatan saja.
8. **Aksesibilitas:** kontras tinggi, teks ringkas, label selain warna, navigasi keyboard dan urutan fokus yang jelas. Media/UX acceptance tetap berada pada W2/W3/W5, bukan menjadi gate W1.

## 3. Urutan belajar dan fungsi naratif

- **M01 — orientasi dan kode:** murid memahami sistem bilangan dan cara membaca informasi kuantitatif.
- **M02 — perubahan stok:** murid menggunakan bilangan untuk menjelaskan perubahan dan selisih.
- **M03 — produksi dan distribusi:** murid mengelompokkan, mengalikan, membagi dan menafsirkan sisa.
- **M04 — jadwal dan pola:** murid menemukan struktur berulang serta nilai yang hilang.
- **M05 — pembagian adil:** murid menggunakan keseluruhan dan bagian sama besar, lalu menghubungkan representasi.
- **M06 — pengukuran lapangan:** murid memilih satuan/alat dan membedakan luas dari volume.
- **M07 — desain ruang kota:** murid mengklasifikasikan dan merakit bentuk berdasarkan sifat.
- **M08 — laporan kota:** murid membaca representasi data dan menyampaikan kesimpulan yang didukung bukti.
- **M09 — festival kota:** murid memilih strategi lintas bab, memeriksa kewajaran, dan menjelaskan solusi.

## 4. Rekap inventaris dan automated backtest

Berdasarkan struktur data pada `main` saat audit:

| Inventaris | Target | Kriteria |
|---|---:|---|
| Bab | 9 | Kode berurutan G04-M01–G04-M09 |
| Lesson | 27 | 3 lesson per bab; objective tertaut ke objective bab |
| Aktivitas | minimal 81 | Explain, example, practice dan konten ber-ID |
| Assessment | 29 | Prompt, kunci dan penjelasan terisi |
| Sesi online | 36 | Objective tertaut dan video plan tersedia |
| Teacher clinic | 12 | Klinik dipisahkan dari paket online siswa |
| Hint | 3 per sesi online | Bertahap, tidak kosong |
| Answer-key isolation | 9/9 | Proyeksi siswa tidak membawa correctAnswer/explanation |

Tes `src/domain/g04-w1-thematic-plan.test.mjs` mengunci:
- cakupan sembilan tema, dunia Numeria, peran/pemandu, visual direction dan mekanik tematik;
- tautan mechanic/lesson/session ke objective bab;
- jumlah lesson, sesi online, klinik, video link dan hint;
- baseline kunci jawaban untuk seluruh 29 assessment;
- backtest aritmetika independen untuk operasi, pembagian bersisa, konversi satuan, pecahan/persen dan masalah integratif.

Baseline test adalah regresi atas isi yang ada, bukan bukti bahwa seluruh narasi, hint, feedback atau setiap klaim sumber telah dicocokkan kata demi kata ke buku resmi. Perubahan materi harus memperbarui test baseline secara eksplisit dan disertai alasan.

## 5. Source authority dan status ketidakpastian

### Sumber normatif yang berhasil ditemukan

- **Permendikdasmen Nomor 12 Tahun 2025, Lampiran II, bagian Matematika** — JDIH resmi Kemendikdasmen: https://jdih.kemendikdasmen.go.id/sjdih/siperpu/dokumen/salinan/Permendikdasmen_No_12_Tahun_2025_ttg_Standar_Isi_pada_Pe.pdf
  - Mendukung ruang lingkup umum: konsep bilangan dan relasinya; operasi aritmetika; pola; geometri; pengukuran/estimasi; dan interpretasi data.
  - Dokumen Standar Isi ini tidak dengan sendirinya membuktikan setiap detail urutan, batas bilangan, strategi, atau butir soal Fase B.
- **Buku Matematika untuk SD/MI Kelas IV (Hobri dkk., 2022)** disebut sebagai referensi bab pada dossier proyek. Kesesuaian halaman/aktivitas per butir tidak dinyatakan terverifikasi hanya karena judul buku tercantum. Portal buku resmi: https://buku.kemdikbud.go.id/

### Status source-to-objective — reconciled against official references

- G04-M01 sampai G04-M03: `crosswalk-verified` pada data chapter.
- G04-M04 sampai G04-M08: source crosswalk sekarang `crosswalk-verified` pada level bagian/ruang lingkup setelah dicocokkan dengan CP Fase B 2025 dan daftar isi/bagian buku siswa resmi: M04 = Bab 1 bagian I (hlm. cetak 48–54) + Bab 3 (85–102); M05 = Bab 2 (55–84); M06 = CP Fase B untuk panjang/massa dan Bab 4 (103–138) untuk luas/volume; M07 = Bab 5 (139–176); M08 = Bab 6 (177–194). Ini mengesahkan crosswalk sumber, bukan setiap kalimat, contoh, asesmen, kunci atau seluruh cakupan rinci.
- G04-M09 tetap `draft-from-mapping`: tidak ada satu bab buku yang menjadi sumber langsung; setiap butir integrasi harus ditelusuri ke kompetensi terdahulu sebelum dinaikkan.
- Sembilan dossier CADAS tetap dipin ke commit `0a1061eea58b8111f04d61c5d98190345f53998b`. Pin commit menjamin identitas versi sumber, bukan validitas akademik atau otoritas normatif.
- **Batas M03 belum ditutup:** CP Fase B pada halaman cetak 13 menetapkan perkalian/pembagian sampai 100, sedangkan uraian materi esensial Fase B pada halaman cetak 58 menyebut sampai 1.000. Untuk saat ini pertahankan batas 100 sesuai CP sebagai capaian fase; jangan memperluas materi/asesmen ke 1.000 sebelum konflik normatif diselesaikan.
- **Batas M07:** bangun ruang hanya retrieval Fase A; Q07 tetap HOLD dan tidak boleh masuk aset siswa/skoring.
- Jika klaim per butir belum dapat dilacak sampai locator resmi yang dapat diperiksa, pertahankan status item `UNVERIFIED`; jangan menebak nomor halaman atau mengarang kutipan.

## 6. Keputusan W1

W1 dapat ditutup sebagai **AUTOMATED-PASS WITH EXPLICIT SOURCE LIMITATIONS** setelah test baru dan test suite utama lulus pada exact `main` SHA. Tidak ada persetujuan manusia sebagai gate teknis. Penutupan ini berarti struktur tematik, keterlacakan internal, inventaris, isolasi kunci dan baseline 29 assessment lolos otomasi; **bukan** klaim bahwa seluruh konten telah disahkan oleh sumber resmi.

Batas yang tetap terlihat:
- 8/9 chapter source crosswalk berstatus `crosswalk-verified` pada level bagian/ruang lingkup; M09 tetap draft integration mapping. Ini tidak mengubah 9/9 chapter item content yang masih `UNVERIFIED`.
- 27 lesson dan seluruh hint/feedback telah diperiksa secara struktural dan objective-linked, tetapi bukan seluruh kalimat diverifikasi terhadap halaman sumber;
- visual/media, aksesibilitas dan kualitas render berada pada W2/W3/W5;
- W1 GREEN tidak mengubah status keseluruhan produk menjadi release-ready.

**No-go tetap:** tidak ada branch/PR, Vercel deploy, mutasi Neon/Blob produksi, worker aktif, paid provider call, OAuth publication atau external publishing.


## Product-release boundary — 23 December 2026

G04 is initial pilot/working content used to exercise Edu3D Studio. Its academic review is an ongoing editorial workstream, not a prerequisite for finalizing the application. M03 scope reconciliation, M09 integration mapping, M07 Q07 HOLD, 21 alignment signals, and item-level review of all chapters remain visible in the content backlog. They must not be promoted to approved merely because the application is released. Only content approved under the application's review policy may be published to learners. Subsequent human review of this or any future material is normal product operation and does not reopen product finalization.
