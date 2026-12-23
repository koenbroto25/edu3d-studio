import type { LearningExperience } from "../domain/learning-experience"
import type { ProjectSource } from "../domain/project-manifest"

const hints = (first: string, second: string, third: string): [string, string, string] =>
  [first, second, third]

export const G04_M01_TITLE = "Operasi Arsip Rahasia: Buka Kode Kota Numeria"

export const G04_M01_SOURCE_SUMMARY = [
  "Materi sumber CADAS: G04-M01 — Bilangan cacah sampai 10.000.",
  "Cakupan: membaca dan menulis bilangan, nilai tempat, membandingkan/mengurutkan, komposisi/dekomposisi, serta estimasi dan kewajaran.",
  "Batas bab: operasi hitung, faktor, dan kelipatan berada pada bab G04 berikutnya.",
  "Referensi utama: Matematika untuk SD/MI Kelas IV (Hobri dkk., 2022), Bab 1 bagian A–D; Panduan Mata Pelajaran Matematika Fase A–F (2025), Fase B.",
  "Urutan: O1 membaca/menulis dan nol penjaga posisi; O2 nilai digit serta komposisi/dekomposisi; O3 membandingkan, mengurutkan, dan estimasi kontekstual.",
  "Tema: Operasi Arsip Rahasia di Kota Numeria. Siswa menjadi Codebreaker junior, dibimbing Nara."
].join("\n")

const source = (id: string, name: string, uri: string): ProjectSource => ({
  id, kind: "url", name, uri
})

export const G04_M01_SOURCE_RECORDS: ProjectSource[] = [
  source("cadas-g04-m01-raw", "CADAS G04-M01 — Raw Materials", "https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd/g04-m01/raw-materials.md"),
  source("cadas-g04-m01-references", "CADAS G04-M01 — References and curriculum crosswalk", "https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd/g04-m01/references.md"),
  source("cadas-g04-m01-theme", "CADAS G04-M01 — Thematic Concept", "https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd/g04-m01/thematic-concept.md"),
  source("cadas-g04-shared-delivery", "CADAS G04 — Student Delivery Map", "https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd/g04-shared/G04-SESSION-STUDENT-DELIVERY-MAP.md"),
  source("cadas-g04-o1-script", "CADAS G04-M01 — O1 narration script", "https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd/g04-m01/outputs/sessions/M01-C1-O1/narration-script.md"),
  source("cadas-g04-o2-script", "CADAS G04-M01 — O2 narration script", "https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd/g04-m01/outputs/sessions/M01-C1-O2/narration-script.md"),
  source("cadas-g04-o3-script", "CADAS G04-M01 — O3 narration script", "https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd/g04-m01/outputs/sessions/M01-C1-O3/narration-script.md")
]

export const G04_M01_LEARNING_EXPERIENCE: LearningExperience = {
  learning: {
    subject: "Matematika",
    grade: "Kelas 4 SD",
    curriculum: "Kurikulum Merdeka — Fase B",
    language: "id",
    objectives: [
      "Membaca dan menulis bilangan cacah sampai 10.000, termasuk nol pada posisi tengah dan akhir.",
      "Menentukan nilai digit berdasarkan posisi satuan, puluhan, ratusan, ribuan, dan puluh ribuan pada bilangan 10.000.",
      "Menyusun dan mengurai bilangan berdasarkan nilai tempat.",
      "Membandingkan dan mengurutkan bilangan dengan alasan nilai tempat.",
      "Mengestimasi besaran dan menilai kewajaran bilangan dalam konteks."
    ],
    lessons: [
      {
        id: "g04-m01-lesson-01",
        title: "Membaca dan Menulis Bilangan sampai 10.000",
        content: "Bilangan 0–9.999 menggunakan empat posisi: ribuan, ratusan, puluhan, dan satuan. Tepat 10.000 menggunakan posisi kelima, yaitu puluh ribuan, diikuti empat nol. Nol di tengah atau di akhir menjaga posisi digit lain.",
        objectives: ["Membaca dan menulis bilangan cacah sampai 10.000, termasuk nol pada posisi tengah dan akhir."],
        activities: [
          { id: "g04-m01-l01-explain", type: "explanation", title: "Empat posisi dan batas 10.000", content: "Susun empat rak untuk ribuan, ratusan, puluhan, dan satuan. Saat menunjukkan 10.000, munculkan rak kelima, puluh ribuan. Jangan menyebut 10.000 sebagai bilangan empat angka." },
          { id: "g04-m01-l01-example", type: "example", title: "Membaca 3.286 dan 7.003", content: "3.286 dibaca tiga ribu dua ratus delapan puluh enam. 7.003 dibaca tujuh ribu tiga. Dua nol di tengah tidak diucapkan, tetapi wajib ditulis untuk menjaga posisi ratusan dan puluhan." },
          { id: "g04-m01-l01-practice", type: "practice", title: "Scanner Arsip", content: "Baca 6.004. Tunjukkan dua posisi yang berisi nol dan jelaskan mengapa keduanya tidak boleh dihapus." },
          { id: "g04-m01-l01-reflect", type: "reflection", title: "Periksa posisi nol", content: "Bandingkan 7.003, 703, dan 7.300. Jelaskan mengapa ketiganya memiliki nilai yang berbeda." }
        ]
      },
      {
        id: "g04-m01-lesson-02",
        title: "Nilai Tempat dan Bongkar-Pasang Bilangan",
        content: "Nilai digit bergantung pada tempatnya. Digit 5 pada posisi puluhan bernilai 50, sedangkan pada ratusan bernilai 500 dan pada satuan bernilai 5. Komposisi dan dekomposisi harus mempertahankan nilai total.",
        objectives: [
          "Menentukan nilai digit berdasarkan posisi satuan, puluhan, ratusan, ribuan, dan puluh ribuan pada bilangan 10.000.",
          "Menyusun dan mengurai bilangan berdasarkan nilai tempat."
        ],
        activities: [
          { id: "g04-m01-l02-explain", type: "explanation", title: "Rak Nilai Tempat", content: "Tempatkan setiap digit pada kolom ribuan, ratusan, puluhan, dan satuan. Untuk 10.000 gunakan kolom tambahan puluh ribuan." },
          { id: "g04-m01-l02-example", type: "example", title: "Nilai digit pada 2.150", content: "2.150 = 2.000 + 100 + 50 + 0. Digit 5 berada pada posisi puluhan sehingga nilainya 50." },
          { id: "g04-m01-l02-practice", type: "practice", title: "Mesin Bongkar-Pasang", content: "Uraikan 6.849 menjadi 6.000 + 800 + 40 + 9. Kemudian susun 7.304 dari 7.000 + 300 + 4; nol pada puluhan menjaga posisi satuan." },
          { id: "g04-m01-l02-reflect", type: "reflection", title: "Bentuk uraian setara", content: "Jelaskan mengapa bentuk uraian yang berbeda dapat tetap benar selama nilai totalnya sama." }
        ]
      },
      {
        id: "g04-m01-lesson-03",
        title: "Duel Kode: Membandingkan, Mengurutkan, dan Mengestimasi",
        content: "Bandingkan bilangan dari nilai tempat terbesar dan bergerak ke kanan hanya jika nilainya sama. Estimasi membantu menilai kewajaran dalam konteks, tetapi tidak menggantikan nilai tepat saat nilai tepat diminta.",
        objectives: [
          "Membandingkan dan mengurutkan bilangan dengan alasan nilai tempat.",
          "Mengestimasi besaran dan menilai kewajaran bilangan dalam konteks."
        ],
        activities: [
          { id: "g04-m01-l03-explain", type: "explanation", title: "Banding dari Kiri", content: "Bandingkan 4.582 dan 4.528. Ribuan dan ratusan sama; pada puluhan, 8 lebih besar daripada 2, jadi 4.582 lebih besar." },
          { id: "g04-m01-l03-example", type: "example", title: "Urutkan kode arsip", content: "Urutan 3.590, 3.950, 4.509, dan 4.905 adalah 3.590 < 3.950 < 4.509 < 4.905. Periksa dari posisi terbesar." },
          { id: "g04-m01-l03-practice", type: "practice", title: "Gerbang Duel Kode", content: "Bandingkan dua bilangan baru. Tuliskan posisi pertama yang berbeda dan gunakan alasan itu untuk menentukan urutannya." },
          { id: "g04-m01-l03-context", type: "simulation", title: "Perkiraan Muatan Gudang", content: "Untuk konteks estimasi, 4.860 lebih dekat ke 4.900 (jarak 40) daripada ke 4.800 (jarak 60). Ini aplikasi kontekstual CADAS, bukan kompetensi mastery pembulatan formal." }
        ]
      }
    ],
    assessment: [
      { id: "g04-m01-assess-01", type: "short-answer", prompt: "Apa yang ditunjukkan oleh 7.003 pada rak nilai tempat?", correctAnswer: "Tujuh ribu tiga; kedua nol menjaga posisi ratusan dan puluhan.", explanation: "Rak kosong tidak diucapkan sebagai angka, tetapi nol tetap wajib ditulis." },
      { id: "g04-m01-assess-02", type: "short-answer", prompt: "Berapa nilai digit 5 pada posisi puluhan dalam bilangan 2.150?", correctAnswer: "50, karena digit 5 berada di posisi puluhan.", explanation: "Nilai digit ditentukan oleh tempatnya." },
      { id: "g04-m01-assess-03", type: "short-answer", prompt: "Saat membandingkan 4.582 dan 4.528, posisi mana yang pertama kali berbeda?", correctAnswer: "4.582 lebih besar; posisi pertama yang berbeda adalah puluhan, 8 > 2.", explanation: "Ribuan dan ratusan sama, sehingga perbandingan berhenti pada puluhan." },
      { id: "g04-m01-assess-04", type: "short-answer", prompt: "Bagaimana menempatkan digit 1 pada bilangan 10.000 di rak nilai tempat?", correctAnswer: "Digit 1 berada pada puluh ribuan dan empat nol menjaga posisi ribuan, ratusan, puluhan, dan satuan.", explanation: "10.000 bukan bilangan empat angka." },
      { id: "g04-m01-assess-05", type: "short-answer", prompt: "Berapa jarak 4.860 ke 4.900 dan ke 4.800?", correctAnswer: "Jaraknya 40 ke 4.900 dan 60 ke 4.800.", explanation: "Ini penerapan estimasi kontekstual dan bukan syarat mastery pembulatan formal." }
    ]
  },
  sourceDossier: {
    scope: "G04-M01 — bilangan cacah sampai 10.000: membaca/menulis, nilai tempat, membandingkan/mengurutkan, komposisi/dekomposisi, serta estimasi dan kewajaran.",
    sourceBasis: [
      "CADAS G04-M01 raw-materials.md dan references.md.",
      "Hobri dkk. (2022), Matematika untuk SD/MI Kelas IV, Bab 1 bagian A–D.",
      "Panduan Mata Pelajaran Matematika Fase A–F (2025), Fase B."
    ],
    sourceRefs: [
      { sourceId: "cadas-g04-m01-raw", locator: "raw-materials.md bagian 1–3", claim: "Cakupan dan materi inti G04-M01, nilai tempat, perbandingan, komposisi/dekomposisi dan estimasi." },
      { sourceId: "cadas-g04-m01-references", locator: "references.md: official curriculum and textbook crosswalk", claim: "Crosswalk kurikulum Fase B dan buku teks Bab 1 bagian A–D." },
      { sourceId: "cadas-g04-m01-theme", locator: "thematic-concept.md bagian 1–6", claim: "Tema Kota Numeria, peran Codebreaker, Nara, visual dan mekanik pembelajaran." },
      { sourceId: "cadas-g04-shared-delivery", locator: "G04-SESSION-STUDENT-DELIVERY-MAP.md: M01-C1-O1/O2/O3", claim: "Tujuan, guided task, independent task, transfer, hint dan feedback tiga sesi." },
      { sourceId: "cadas-g04-o1-script", locator: "outputs/sessions/M01-C1-O1/narration-script.md", claim: "Naskah O1 tentang membaca/menulis dan nol penjaga posisi." },
      { sourceId: "cadas-g04-o2-script", locator: "outputs/sessions/M01-C1-O2/narration-script.md", claim: "Naskah O2 tentang nilai digit dan komposisi/dekomposisi." },
      { sourceId: "cadas-g04-o3-script", locator: "outputs/sessions/M01-C1-O3/narration-script.md", claim: "Naskah O3 tentang perbandingan, pengurutan dan estimasi." }
    ],
    assumptions: [
      "Konten diadaptasi ke format LearningExperience Edu3D; aset biner dan kunci guru tidak dimasukkan ke output siswa.",
      "Estimasi pembulatan ke ratusan ditempatkan sebagai aplikasi kontekstual, bukan mastery inti."
    ],
    verificationNeeded: [
      "Pertahankan status materi sumber CADAS sebagai draft akademik; aplikasi dapat memakai dan mengedit materi ini tanpa mengklaim bahwa paket media final sudah tersedia.",
      "Audio Charon, MP4 final dan caption tersinkron masih belum tersedia pada paket sumber."
    ]
  },
  thematicConcept: {
    title: G04_M01_TITLE,
    premise: "Kota Numeria kehilangan susunan arsip kode pengiriman. Kamu menjadi Codebreaker junior yang membantu Nara membaca kode, menemukan nilai digit, membongkar dan merakit bilangan, lalu mengurutkan arsip kota.",
    learnerRole: "Codebreaker junior",
    guideCharacter: "Nara",
    visualDirection: "Ruang kendali arsip futuristik yang hangat, latar terang dan kontras tinggi. Satu fokus visual per layar, label kata dan simbol, empat rak nilai tempat untuk 0–9.999 dan satu rak puluh ribuan khusus untuk 10.000.",
    mechanics: [
      { objective: "Membaca dan menulis bilangan cacah sampai 10.000, termasuk nol pada posisi tengah dan akhir.", interaction: "Scanner kode: pilih nama bilangan atau susun digit dari nama", feedback: "Sorot posisi nol yang menjaga nilai digit lain." },
      { objective: "Menentukan nilai digit berdasarkan posisi satuan, puluhan, ratusan, ribuan, dan puluh ribuan pada bilangan 10.000.", interaction: "Tempatkan digit ke rak nilai tempat dan bongkar-pasang kartu nilai", feedback: "Tampilkan nilai digit serta kontribusi tiap posisi." },
      { objective: "Membandingkan dan mengurutkan bilangan dengan alasan nilai tempat.", interaction: "Duel kode dengan sorotan pada posisi pertama yang berbeda", feedback: "Bandingkan dari kiri dan lanjut ke kanan hanya jika sama." }
    ]
  },
  videoPlan: [
    { id: "V-G04-M01-C1-O1", title: "Kode yang Salah Rak", objective: "Membaca dan menulis bilangan cacah sampai 10.000, termasuk nol pada posisi tengah dan akhir.", narrationOutline: "Hook Kota Numeria; empat posisi untuk 0–9.999 dan lima posisi khusus untuk 10.000; contoh 3.286 dan 7.003; tulis 1.025 dan 8.070; jeda prediksi 9.005; lanjut ke latihan HTML baru.", durationMinutes: 6 },
    { id: "V-G04-M01-C1-O2", title: "Nilai di Balik Digit", objective: "Menentukan nilai digit berdasarkan posisi satuan, puluhan, ratusan, ribuan, dan puluh ribuan pada bilangan 10.000.", narrationOutline: "Retrieval 7.003; nilai digit 5 pada 2.150; uraikan 6.849; rakit 7.304; jeda prediksi 4.062; lanjut ke latihan HTML baru.", durationMinutes: 5 },
    { id: "V-G04-M01-C1-O3", title: "Gerbang Duel Kode", objective: "Membandingkan dan mengurutkan bilangan dengan alasan nilai tempat.", narrationOutline: "Bandingkan 4.582 dengan 4.528; non-contoh 7.406/7.409; urut kode arsip; estimasi kontekstual 4.860; jeda 5.308/5.380; lanjut ke latihan HTML baru.", durationMinutes: 6 }
  ],
  deliveryPlan: [
    {
      id: "M01-C1-O1", mode: "online", objective: "Membaca dan menulis bilangan cacah sampai 10.000, termasuk nol pada posisi tengah dan akhir.",
      videoId: "V-G04-M01-C1-O1",
      guidedActivity: "Baca 6.004 dan jelaskan dua nol internal.",
      independentPractice: "Baca 6.080.",
      transferTask: "Baca 8.006 dan jelaskan fungsi nol; bandingkan dengan 806.",
      hints: hints("Susun 6.004 pada empat kolom nilai tempat.", "Tunjuk posisi ratusan dan puluhan yang berisi nol.", "Baca dari ribuan dan lewati posisi kosong tanpa menghapus nol pada lambang bilangan."),
      feedback: "6.004 dibaca enam ribu empat; nol pada ratusan dan puluhan menjaga posisi.",
      evidence: "Ketepatan bacaan, posisi nol dan alasan siswa."
    },
    {
      id: "M01-C1-O2", mode: "online", objective: "Menentukan nilai digit berdasarkan posisi satuan, puluhan, ratusan, ribuan, dan puluh ribuan pada bilangan 10.000.",
      videoId: "V-G04-M01-C1-O2",
      guidedActivity: "Tentukan nilai digit 5 pada 4.052 dan uraikan 10.000 dalam lima posisi.",
      independentPractice: "Tentukan nilai digit 8 pada 2.083.",
      transferTask: "Uraikan 5.040 menurut nilai tempat dan uraikan 10.000 dengan tabel lima posisi.",
      hints: hints("Temukan digit yang ditanyakan.", "Tentukan kolom nilai tempat digit itu.", "Kalikan digit dengan nilai posisinya; untuk 10.000 gunakan puluh ribuan dan empat nol."),
      feedback: "Nilai digit 5 di puluhan adalah 50; 10.000 memakai lima posisi.",
      evidence: "Nilai digit, dekomposisi dan representasi batas 10.000."
    },
    {
      id: "M01-C1-O3", mode: "online", objective: "Membandingkan dan mengurutkan bilangan dengan alasan nilai tempat.",
      videoId: "V-G04-M01-C1-O3",
      guidedActivity: "Estimasi kontekstual 3.860 ke ratusan dengan membandingkan 3.800 dan 3.900; bukan mastery pembulatan formal.",
      independentPractice: "Urutkan 2.604, 2.640 dan 2.046 dari yang terkecil.",
      transferTask: "Perkirakan 3.480 ke ratusan dengan membandingkan 3.400 dan 3.500; jelaskan jarak.",
      hints: hints("Tentukan dua ratusan berurutan yang mengapit bilangan.", "Bandingkan jarak ke ratusan bawah dan atas.", "Pilih patokan yang lebih dekat dan jelaskan bahwa ini estimasi kontekstual."),
      feedback: "Estimasi harus menyebut patokan dan jarak; tidak menjadi syarat mastery pembulatan formal.",
      evidence: "Urutan benar, alasan nilai tempat dan asumsi estimasi."
    },
    {
      id: "M01-C1-MANUAL", mode: "teacher-clinic", objective: "Membandingkan dan mengurutkan bilangan dengan alasan nilai tempat.",
      guidedActivity: "Klinik guru: siswa menjelaskan strategi membandingkan dua bilangan dan memeriksa estimasi pada konteks baru.",
      independentPractice: "Bandingkan 6.408 dan 6.480 dengan alasan nilai tempat.",
      transferTask: "Buat satu contoh estimasi kontekstual dan jelaskan batas penggunaannya.",
      hints: hints("Bandingkan digit dari posisi paling kiri.", "Lanjutkan ke posisi berikutnya hanya jika digit sebelumnya sama.", "Jelaskan bukti nilai tempat dan patokan estimasi."),
      feedback: "Klinik memeriksa alasan dan transfer; estimasi tidak diperlakukan sebagai mastery pembulatan formal.",
      evidence: "Penalaran nilai tempat, komunikasi dan pemeriksaan estimasi."
    }
  ],
  releaseGates: { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" }
}
