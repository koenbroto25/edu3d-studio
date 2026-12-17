# Paket Materi Acceptance Edu3D Studio — Perubahan Wujud Benda

**Status:** DEMO_FIXTURE_NOT_LIVE_AI  
**Fixture ID:** `id-sd4-ipas-perubahan-wujud-v1`  
**Mata pelajaran:** IPAS Kelas 4 SD — Fase B  
**Kurikulum:** Kurikulum Merdeka (perlu verifikasi guru terhadap CP/ATP sekolah)  
**Bahasa:** Indonesia  
**Perkiraan durasi:** 3 sesi ringkas; storyboard video sekitar 2 menit 15 detik.

## Tujuan produk

Paket ini adalah payload pembelajaran utuh untuk menguji rantai produksi Edu3D: materi -> blueprint pengalaman belajar -> manifest -> HTML/aktivitas -> scene 3D -> storyboard -> render MP4/SRT -> penyimpanan dan pembukaan ulang. Ini konten demonstrasi yang ditulis untuk acceptance; bukan hasil Gemini live dan bukan materi resmi yang telah disahkan sekolah.

## Isi materi

1. **Kenali Tiga Wujud Benda:** padat, cair, dan gas beserta contoh sehari-hari.
2. **Perubahan Wujud karena Kalor:** mencair, membeku, menguap, dan mengembun.
3. **Gunakan Konsep dalam Kehidupan:** es krim, freezer, genangan air, dan pengembunan pada gelas dingin.

Materi menyertakan miskonsepsi penting, aktivitas klasifikasi, refleksi, jurnal pengamatan, asesmen, rubrik guru, remediasi, dan pengayaan.

## Pengalaman interaktif

Tema: **Misi Laboratorium Cuaca**. Peserta didik berperan sebagai peneliti cilik yang membantu Nara. Interaksi yang dirancang:
- klasifikasi gambar padat/cair/gas;
- menyusun panah perubahan wujud;
- menjelaskan fenomena pengembunan pada gelas dingin.

Rancangan scene Three.js membandingkan susunan partikel pada padat, cair, dan gas. Diagram dan alt text disediakan untuk fallback/non-WebGL dan aksesibilitas.

## Produksi video

Storyboard mencakup 5 shot: pembuka, tiga wujud benda, empat perubahan wujud, contoh sehari-hari, serta tantangan/penutup. Narasi teks tersedia untuk tiap shot. Audio TTS bukan bagian dari fixture ini dan tidak boleh diklaim tersedia.

## Asesmen dan perlindungan kunci jawaban

Lima soal mencakup pilihan ganda, benar/salah, dan jawaban singkat. Kunci jawaban dan penjelasan hanya untuk guru. Proyeksi learner/student harus menghapus `correctAnswer` dan `explanation` di semua tingkat nested question. Tes wajib memastikan jawaban tidak bocor ke HTML/JSON learner export.

## Syarat penggunaan

Guru wajib memeriksa ketepatan akademik, kesesuaian CP/ATP, bahasa, dan aksesibilitas sebelum penggunaan formal. Tidak memerlukan kegiatan berbahaya; contoh pemanasan hanya dijelaskan lewat ilustrasi atau demonstrasi guru yang aman.

## Acceptance checklist

- [ ] JSON schema dan canonical ProjectManifest valid.
- [ ] Teacher view mempertahankan seluruh kunci dan rubrik.
- [ ] Student/learner projection menghapus semua kunci jawaban dan penjelasan.
- [ ] HTML hasil render memuat 3 lesson, aktivitas, dan asesmen.
- [ ] Scene 3D dapat dirender; non-WebGL fallback tetap informatif.
- [ ] Storyboard memuat 5 shot, narasi, durasi, dan subtitle SRT.
- [ ] MP4 dapat dibaca ulang dan terhubung ke revision manifest yang tepat.
- [ ] Manifest dapat disimpan, direopen, dan diverifikasi checksum.
- [ ] Cross-workspace read ditolak.
- [ ] Release gates tetap pending sampai review manusia dilakukan.

## Provenance

Konten asli untuk demonstrasi dan pengujian acceptance Edu3D Studio. Tidak ada aset eksternal yang disertakan. Lihat `learning-material.json` sebagai sumber data kanonik fixture.
