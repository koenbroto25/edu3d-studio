# Production Proof QA — CADAS G04-M01
**Status: INTERNAL DRAFT / NOT RELEASED.**

## Paket yang disiapkan
- `project-manifest.json`: sumber, cakupan, tujuan, tiga lesson, assessment, konsep tematik, video plan, delivery plan, release gates.
- `student/index.html`: beranda dan peta sesi.
- `student/o1.html`, `o2.html`, `o3.html`: tiga paket HTML mandiri (satu per sesi online), dengan input jawaban, penyimpanan lokal, hint, dan penanda sudah mencoba; kunci jawaban tidak disertakan pada HTML siswa.
- `teacher/teacher-pack.md`: script/storyboard tiga video, Teacher Clinic, kunci privat.

## Traceability
- 1 siklus: O1/O2/O3 online + 1 Teacher Clinic.
- O1: membaca 6.080; transfer 8.006.
- O2: nilai digit 8 pada 2.083; uraikan 5.040.
- O3: urut 2.604, 2.640, 2.046; estimasi 3.480.
- Target video 6+5+6 = 17 menit; bukan durasi hasil render.
- Kunci jawaban tidak dimasukkan ke HTML siswa.

## Belum terbukti
- Round-trip project manifest melalui UI/API Edu3D.
- Gemini live generation.
- Audio/voice, caption sinkron, visual scene render dan MP4.
- Uji beban siswa, academic lock, teacher/owner approval.
- YouTube/Canva publish.

Jangan ubah release gates ke approved sebelum bukti masing-masing tersedia.
