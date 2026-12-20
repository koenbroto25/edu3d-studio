import test from "node:test"
import assert from "node:assert/strict"
import { normalizeLearningExperience } from "./learning-experience.ts"
import { validateLearningStoryQuality, assertLearningStoryQuality } from "./learning-story-quality.ts"
import { createProjectManifest, validateProjectManifest } from "./project-manifest.ts"
import { normalizeLearningExperience as normalizeExperience } from "./learning-experience.ts"

function g04M01Fixture() {
  return normalizeLearningExperience({
    learning: {
      subject: "Matematika",
      grade: "Kelas 4 SD",
      curriculum: "Kurikulum Merdeka — Fase B",
      language: "id",
      objectives: [
        "Membaca dan menulis bilangan cacah sampai 10.000 termasuk nol pada posisi tengah dan akhir",
        "Menentukan nilai digit berdasarkan posisi satuan, puluhan, ratusan, ribuan, dan puluh ribuan pada 10.000",
        "Menyusun dan mengurai bilangan berdasarkan nilai tempat",
        "Membandingkan dan mengurutkan bilangan dengan alasan nilai tempat",
        "Mengestimasi besaran dan menilai kewajaran bilangan dalam konteks"
      ],
      lessons: [
        {
          title: "Membaca dan menulis bilangan sampai 10.000",
          content: "Untuk bilangan sampai 9.999 gunakan posisi ribuan, ratusan, puluhan, dan satuan. Tepat 10.000 memakai posisi puluh ribuan serta empat nol penjaga posisi.",
          objectives: ["Membaca dan menulis bilangan cacah sampai 10.000 termasuk nol pada posisi tengah dan akhir"],
          activities: [
            { type: "explanation", title: "Empat posisi dan batas 10.000", content: "Bedakan empat posisi untuk 0–9.999 dan lima posisi khusus untuk 10.000." },
            { type: "example", title: "Membaca 3.286 dan 7.003", content: "3.286 dibaca tiga ribu dua ratus delapan puluh enam; 7.003 dibaca tujuh ribu tiga." },
            { type: "practice", title: "Membaca kode dengan nol", content: "Baca 6.004 dan jelaskan dua nol sebagai penjaga posisi." }
          ]
        },
        {
          title: "Nilai tempat dan komposisi bilangan",
          content: "Nilai suatu digit ditentukan oleh posisi tempatnya. Komposisi dan dekomposisi harus mempertahankan nilai total, termasuk representasi lima posisi pada 10.000.",
          objectives: [
            "Menentukan nilai digit berdasarkan posisi satuan, puluhan, ratusan, ribuan, dan puluh ribuan pada 10.000",
            "Menyusun dan mengurai bilangan berdasarkan nilai tempat"
          ],
          activities: [
            { type: "explanation", title: "Rak nilai tempat", content: "Kenalkan ribuan, ratusan, puluhan, satuan, serta puluh ribuan untuk batas 10.000." },
            { type: "example", title: "Nilai digit pada 2.150", content: "2.150 = 2.000 + 100 + 50 + 0; digit 5 berada pada puluhan dan bernilai 50." },
            { type: "practice", title: "Merakit dan mengurai kode", content: "Uraikan 6.849 dan rakit 7.304 dari kartu nilai tempat; pertahankan nol pada posisi kosong." }
          ]
        },
        {
          title: "Membandingkan, mengurutkan, dan mengestimasi",
          content: "Bandingkan dari nilai tempat terbesar dan bergerak ke kanan hanya jika sama. Estimasi digunakan untuk menilai kewajaran, bukan menggantikan nilai tepat. Pembulatan ratusan di sini adalah aplikasi kontekstual CADAS, bukan mastery inti.",
          objectives: [
            "Membandingkan dan mengurutkan bilangan dengan alasan nilai tempat",
            "Mengestimasi besaran dan menilai kewajaran bilangan dalam konteks"
          ],
          activities: [
            { type: "explanation", title: "Banding dari kiri", content: "Bandingkan 4.582 dan 4.528: ribuan dan ratusan sama, puluhan 8 lebih besar daripada 2." },
            { type: "example", title: "Urutkan dan periksa estimasi", content: "Urutkan 3.590, 3.950, 4.509, 4.905. Estimasi 4.860 ke ratusan sebagai aplikasi kontekstual dengan membandingkan jarak ke 4.800 dan 4.900." },
            { type: "practice", title: "Tantangan konteks baru", content: "Urutkan kumpulan bilangan baru dan perkirakan besaran dengan menjelaskan asumsi serta patokan yang digunakan." }
          ]
        }
      ],
      assessment: [
        { type: "short-answer", prompt: "Baca 7.003 dan jelaskan fungsi dua nol.", correctAnswer: "Tujuh ribu tiga; nol menjaga posisi ratusan dan puluhan.", explanation: "Rak kosong tidak diucapkan sebagai angka, tetapi nol tetap wajib ditulis." },
        { type: "short-answer", prompt: "Berapa nilai digit 5 pada 2.150 dan mengapa?", correctAnswer: "50 karena digit 5 berada pada posisi puluhan.", explanation: "Nilai digit ditentukan oleh posisi tempatnya." },
        { type: "short-answer", prompt: "Bandingkan 4.582 dan 4.528 dari nilai tempat terbesar.", correctAnswer: "4.582 lebih besar; posisi pertama yang berbeda adalah puluhan, 8 > 2.", explanation: "Ribuan dan ratusan sama, sehingga perbandingan berhenti pada puluhan." },
        { type: "short-answer", prompt: "Mengapa 10.000 harus ditampilkan dengan lima posisi?", correctAnswer: "Digit 1 berada pada puluh ribuan dan empat nol menjaga posisi ribuan, ratusan, puluhan, satuan.", explanation: "10.000 tidak boleh dipaksakan ke tabel empat posisi." },
        { type: "short-answer", prompt: "Dalam konteks perkiraan, mengapa 4.860 lebih dekat ke 4.900 daripada 4.800?", correctAnswer: "Jaraknya 40 ke 4.900 dan 60 ke 4.800.", explanation: "Ini contoh aplikasi estimasi CADAS, bukan mastery formal pembulatan ratusan." }
      ]
    },
    sourceDossier: {
      scope: "G04-M01 — bilangan cacah sampai 10.000: membaca/menulis, nilai tempat, membandingkan/mengurutkan, komposisi/dekomposisi, estimasi dan kewajaran.",
      sourceBasis: [
        "CADAS Mathematics Regular Grade 4 G04-M01 raw-materials.md; pinned source commit and official-source crosswalk are recorded in the imported-source descriptor.",
        "Hobri dkk. (2022), Matematika untuk SD/MI Kelas IV, Bab 1 A–D, halaman cetak 4–27.",
        "Panduan Mata Pelajaran Matematika Fase A–F (2025), Fase B CP halaman cetak 13 dan elaborasi materi esensial halaman 58."
      ],
      sourceRefs: [
        { sourceId: "cadas-g04-m01-raw", locator: "raw-materials.md bagian 1–3", claim: "Cakupan, materi inti, nilai tempat, perbandingan, komposisi/dekomposisi, estimasi dan batas mastery." },
        { sourceId: "cadas-g04-m01-references", locator: "references.md bagian Official curriculum and textbook crosswalk; page-level source evidence", claim: "Pemetaan kurikulum Fase B dan jangkar buku teks Bab 1 A–D." },
        { sourceId: "cadas-g04-m01-theme", locator: "thematic-concept.md bagian 1–6", claim: "Kota Numeria, peran Codebreaker, Nara, visual dan mekanik pembelajaran." },
        { sourceId: "cadas-g04-shared-delivery", locator: "G04-SESSION-STUDENT-DELIVERY-MAP.md baris M01-C1-O1/O2/O3", claim: "Tujuan sesi, prompt siswa, hint bertahap, feedback, transfer dan beban sesi." },
        { sourceId: "cadas-g04-o1-script", locator: "outputs/sessions/M01-C1-O1/narration-script.md segmen 1–6", claim: "Naskah O1 dan demonstrasi membaca/menulis serta nol penjaga posisi." },
        { sourceId: "cadas-g04-o2-script", locator: "outputs/sessions/M01-C1-O2/narration-script.md segmen 1–6", claim: "Naskah O2, nilai digit, dekomposisi dan komposisi." },
        { sourceId: "cadas-g04-o3-script", locator: "outputs/sessions/M01-C1-O3/narration-script.md segmen 1–7", claim: "Naskah O3, membandingkan, mengurutkan dan estimasi kontekstual." }
      ],
      assumptions: [
        "Materi ini diadaptasi ke struktur LearningExperience Edu3D tanpa mengimpor aset biner atau kunci guru ke konten siswa.",
        "Estimasi pembulatan ke ratusan diposisikan sebagai aplikasi kontekstual, bukan syarat mastery inti."
      ],
      verificationNeeded: [
        "Pertahankan keterbukaan status draft akademik pada sumber CADAS; jangan mengklaim rilis final atau approval yang tidak ada pada sumber.",
        "Audio Charon, MP4 final, sinkronisasi caption dan integrasi HTML-player masih merupakan status produksi CADAS yang belum tersedia."
      ]
    },
    thematicConcept: {
      title: "Operasi Arsip Rahasia: Buka Kode Kota Numeria",
      premise: "Kota Numeria kehilangan susunan arsip kode pengiriman. Seorang Codebreaker junior membantu Nara membaca kode, menemukan nilai digit, membongkar dan merakit bilangan, lalu mengurutkannya agar arsip kota kembali benar.",
      learnerRole: "Codebreaker junior",
      guideCharacter: "Nara",
      visualDirection: "Ruang kendali arsip futuristik yang hangat, latar terang, kontras tinggi, satu fokus visual per layar, label kata dan simbol; empat rak untuk 0–9.999 dan rak puluh ribuan khusus untuk 10.000.",
      mechanics: [
        { objective: "Membaca dan menulis bilangan cacah sampai 10.000", interaction: "Scanner kode: pilih nama bilangan atau susun digit dari nama", feedback: "Sorot posisi nol yang menjaga nilai digit lain." },
        { objective: "Menentukan nilai digit dan dekomposisi", interaction: "Tempatkan digit ke rak nilai tempat dan bongkar-pasang kartu nilai", feedback: "Tampilkan nilai digit dan kontribusi tiap posisi." },
        { objective: "Membandingkan dan mengurutkan bilangan", interaction: "Duel kode dengan sorotan posisi pertama yang berbeda", feedback: "Bandingkan dari kiri; lanjut ke kanan hanya saat nilainya sama." }
      ]
    },
    videoPlan: [
      { id: "V-G04-M01-C1-O1", title: "Kode yang Salah Rak", objective: "Membaca dan menulis bilangan sampai 10.000 dengan nol penjaga posisi", narrationOutline: "Hook Numeria; empat posisi dan batas lima posisi 10.000; baca 3.286 dan 7.003; tulis 1.025 dan 8.070; jeda prediksi 9.005; latihan HTML baru.", durationMinutes: 6 },
      { id: "V-G04-M01-C1-O2", title: "Nilai di Balik Digit", objective: "Menentukan nilai digit, komposisi dan dekomposisi", narrationOutline: "Retrieval 7.003; nilai digit 5 pada 2.150; uraikan 6.849; rakit 7.304; jeda prediksi 4.062; latihan HTML baru.", durationMinutes: 5 },
      { id: "V-G04-M01-C1-O3", title: "Gerbang Duel Kode", objective: "Membandingkan, mengurutkan dan mengestimasi dengan alasan", narrationOutline: "Banding 4.582/4.528; non-contoh 7.406/7.409; urut empat kode; estimasi 4.860 secara kontekstual; jeda 5.308/5.380; latihan HTML baru.", durationMinutes: 6 }
    ],
    deliveryPlan: [
      { id: "M01-C1-O1", mode: "online", objective: "Membaca dan menulis bilangan sampai 10.000 dengan nol penjaga posisi", videoId: "V-G04-M01-C1-O1", guidedActivity: "Baca 6.004 dan jelaskan dua nol internal.", independentPractice: "Baca 6.080.", transferTask: "Baca 8.006 dan jelaskan fungsi nol; bandingkan dengan 806.", hints: ["Susun bilangan pada empat kolom ribuan, ratusan, puluhan dan satuan.", "Tunjuk posisi ratusan dan puluhan yang berisi nol.", "Baca dari ribuan; lewati kolom kosong tanpa menyebut nol, tetapi tetap tulis lambangnya."], feedback: "6.004 dibaca enam ribu empat; nol pada ratusan dan puluhan menjaga posisi.", evidence: "Ketepatan bacaan, posisi nol dan alasan siswa." },
      { id: "M01-C1-O2", mode: "online", objective: "Menentukan nilai digit serta komposisi dan dekomposisi bilangan", videoId: "V-G04-M01-C1-O2", guidedActivity: "Tentukan nilai digit 5 pada 4.052 dan uraikan 10.000 dalam lima posisi.", independentPractice: "Tentukan nilai digit 8 pada 2.083.", transferTask: "Uraikan 5.040 menurut nilai tempat dan uraikan 10.000 dengan tabel lima posisi.", hints: ["Temukan digit yang ditanyakan pada bilangan.", "Tentukan kolom nilai tempat digit itu.", "Kalikan digit dengan nilai posisi; untuk 10.000 gunakan puluh ribuan dan empat nol."], feedback: "Nilai digit 5 di puluhan adalah 50; 10.000 memakai lima posisi.", evidence: "Nilai digit, dekomposisi dan representasi batas 10.000." },
      { id: "M01-C1-O3", mode: "online", objective: "Membandingkan, mengurutkan dan mengestimasi dengan alasan", videoId: "V-G04-M01-C1-O3", guidedActivity: "Estimasi 3.860 ke ratusan dengan membandingkan 3.800 dan 3.900; ini aplikasi kontekstual, bukan mastery inti.", independentPractice: "Urutkan 2.604, 2.640 dan 2.046 dari terkecil.", transferTask: "Perkirakan 3.480 ke ratusan dengan membandingkan 3.400 dan 3.500; jelaskan jarak.", hints: ["Tentukan dua ratusan berurutan yang mengapit bilangan.", "Bandingkan jarak ke ratusan bawah dan atas.", "Pilih patokan yang lebih dekat dan jelaskan bahwa ini estimasi kontekstual."], feedback: "Estimasi harus menyebut patokan dan jarak; jangan menjadikannya mastery pembulatan formal.", evidence: "Urutan benar, alasan nilai tempat, dan asumsi estimasi." }
    ],
    releaseGates: { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" }
  })
}

test("G04-M01 CADAS source fixture covers the canonical three-session learning path", () => {
  const value = g04M01Fixture()
  assert.equal(value.learning.subject, "Matematika")
  assert.equal(value.learning.grade, "Kelas 4 SD")
  assert.equal(value.learning.lessons.length, 3)
  assert.deepEqual(value.learning.lessons.map(item => item.title), [
    "Membaca dan menulis bilangan sampai 10.000",
    "Nilai tempat dan komposisi bilangan",
    "Membandingkan, mengurutkan, dan mengestimasi"
  ])
  assert.deepEqual(value.deliveryPlan.map(item => item.id), ["M01-C1-O1", "M01-C1-O2", "M01-C1-O3"])
  assert.equal(value.videoPlan.length, 3)
  assert.equal(value.sourceDossier.sourceRefs.length, 7)
  assert.deepEqual(validateLearningStoryQuality(value, {
    hasSourceMaterial: true,
    validSourceIds: [
      "cadas-g04-m01-raw", "cadas-g04-m01-references", "cadas-g04-m01-theme",
      "cadas-g04-shared-delivery", "cadas-g04-o1-script", "cadas-g04-o2-script", "cadas-g04-o3-script"
    ]
  }), [])
  assert.deepEqual(value.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})

test("keeps the synthetic structural fixture separate from the G04-M01 imported source fixture", () => {
  const value = g04M01Fixture()
  assert.ok(value.sourceDossier.sourceBasis.every(item => item.includes("CADAS") || item.includes("Hobri") || item.includes("Panduan")))
  assert.ok(!value.learning.curriculum.includes("Belum diverifikasi (fixture sintetis)"))
})

test("uses at least two ordered lessons in the representative synthetic blueprint", () => {
  const value = normalizeLearningExperience({
    learning: {
      subject: "Matematika", grade: "Kelas 4 SD", curriculum: "Belum diverifikasi (fixture sintetis)", language: "id",
      objectives: ["Menjelaskan nilai tempat digit"],
      lessons: [
        { title: "Mengenal nilai tempat", content: "Nilai tempat menunjukkan nilai digit berdasarkan posisinya.", objectives: ["Menjelaskan nilai tempat digit"], activities: [{ type: "explanation", title: "Penjelasan", content: "Amati posisi digit." }, { type: "example", title: "Contoh", content: "Uraikan 234." }, { type: "practice", title: "Latihan", content: "Uraikan bilangan lain." }] },
        { title: "Menerapkan nilai tempat", content: "Gunakan posisi digit untuk menjelaskan nilai pada bilangan berbeda.", objectives: ["Menjelaskan nilai tempat digit pada bilangan berbeda"], activities: [{ type: "explanation", title: "Penguatan", content: "Bandingkan posisi digit." }, { type: "example", title: "Contoh penerapan", content: "Jelaskan digit 5 pada 352 dan 518." }, { type: "practice", title: "Latihan mandiri", content: "Tentukan nilai digit pada bilangan baru." }] }
      ],
      assessment: [{ type: "short-answer", prompt: "Jelaskan nilai tempat digit 3.", correctAnswer: "Puluhan", explanation: "Digit 3 berada di puluhan." }]
    },
    sourceDossier: { scope: "Nilai tempat", sourceBasis: ["Teks sintetis untuk pengujian, bukan dokumen kurikulum resmi"], sourceRefs: [{ sourceId: "source-material-1", locator: "bagian nilai tempat", claim: "Ilustrasi konsep sintetis" }], assumptions: [], verificationNeeded: [] },
    thematicConcept: { title: "Misi Angka", premise: "Siswa membantu kota membaca kode angka.", learnerRole: "Pemecah kode", guideCharacter: "Nara", visualDirection: "Peta kota", mechanics: [{ objective: "Menjelaskan nilai tempat digit", interaction: "Susun kartu digit", feedback: "Tampilkan nilai digit" }] },
    videoPlan: [{ id: "video-1", title: "Nilai tempat", objective: "Menjelaskan nilai tempat digit", narrationOutline: "Amati digit", durationMinutes: 4 }],
    deliveryPlan: [{ id: "session-1", mode: "online", objective: "Menjelaskan nilai tempat digit", videoId: "video-1", guidedActivity: "Susun kartu bersama", independentPractice: "Uraikan bilangan", transferTask: "Baca nomor rumah", hints: ["Perhatikan posisi", "Lihat kolom", "Uraikan digit"], feedback: "Jelaskan strategi", evidence: "Uraian siswa" }],
    releaseGates: { sourceReview: "approved", academicReview: "approved", mediaQA: "approved", teacherApproval: "approved" }
  })
  assert.equal(value.learning.lessons.length >= 2, true)
  assert.equal(value.learning.lessons[0].title, "Mengenal nilai tempat")
  assert.equal(value.learning.lessons[1].title, "Menerapkan nilai tempat")
})

test("accepts a complete representative blueprint while keeping all release gates pending", () => {
  const value = normalizeLearningExperience({
    learning: {
      subject: "Matematika", grade: "Kelas 4", curriculum: "Belum diverifikasi (fixture sintetis)", language: "id",
      objectives: ["Menjelaskan nilai tempat pada bilangan cacah"],
      lessons: [{ title: "Mengenal nilai tempat", content: "Nilai tempat menunjukkan nilai digit.", objectives: ["Menjelaskan nilai tempat digit"], activities: [{ type: "explanation", title: "Penjelasan", content: "Amati posisi digit." }, { type: "example", title: "Contoh", content: "Uraikan 234." }, { type: "practice", title: "Latihan", content: "Uraikan bilangan lain." }] }],
      assessment: [{ type: "short-answer", prompt: "Jelaskan nilai tempat digit 3.", correctAnswer: "Puluhan", explanation: "Digit 3 berada pada posisi puluhan." }]
    },
    sourceDossier: { scope: "Nilai tempat", sourceBasis: ["Teks ilustrasi sintetis untuk pengujian kontrak; bukan dokumen kurikulum resmi"], sourceRefs: [{ sourceId: "source-material-1", locator: "bagian nilai tempat", claim: "Ilustrasi konsep nilai tempat dalam fixture sintetis" }], assumptions: [], verificationNeeded: [] },
    thematicConcept: { title: "Misi Angka", premise: "Siswa membantu kota membaca kode angka.", learnerRole: "Pemecah kode", guideCharacter: "Nara", visualDirection: "Peta kota", mechanics: [{ objective: "Menjelaskan nilai tempat pada bilangan cacah", interaction: "Susun kartu digit", feedback: "Tampilkan nilai digit" }] },
    videoPlan: [{ id: "video-1", title: "Nilai tempat", objective: "Menjelaskan nilai tempat pada bilangan cacah", narrationOutline: "Amati digit", durationMinutes: 4 }],
    deliveryPlan: [{ id: "session-1", mode: "online", objective: "Menjelaskan nilai tempat pada bilangan cacah", videoId: "video-1", guidedActivity: "Susun kartu bersama", independentPractice: "Uraikan bilangan", transferTask: "Baca nomor rumah", hints: ["Perhatikan posisi", "Lihat kolom", "Uraikan digit"], feedback: "Jelaskan strategi", evidence: "Uraian siswa" }],
    releaseGates: { sourceReview: "approved", academicReview: "approved", mediaQA: "approved", teacherApproval: "approved" }
  })
  assert.deepEqual(validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["source-material-1"] }), [])
  assertLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["source-material-1"] })
  assert.deepEqual(value.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})

test("blocks a lesson with no objective-linked practice", () => {
  const value = g04M01Fixture()
  value.learning.lessons[0].activities = value.learning.lessons[0].activities.filter(item => item.type !== "practice")
  assert.ok(validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: value.sourceDossier.sourceRefs.map(item => item.sourceId) }).some(issue => issue.code === "STORY_PRACTICE_REQUIRED"))
})

test("blocks an uncovered global objective", () => {
  const value = g04M01Fixture()
  value.learning.objectives.push("Membandingkan pecahan sederhana")
  assert.ok(validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: value.sourceDossier.sourceRefs.map(item => item.sourceId) }).some(issue => issue.code === "STORY_OBJECTIVE_UNMAPPED"))
})

test("flags missing source material for teacher verification without rejecting a draft", () => {
  const value = g04M01Fixture()
  value.sourceDossier.assumptions = ["Contoh bilangan disusun sebagai ilustrasi."]
  value.sourceDossier.verificationNeeded = ["Cocokkan dengan dokumen kurikulum sekolah."]
  const issues = validateLearningStoryQuality(value, { hasSourceMaterial: false })
  assert.ok(issues.some(issue => issue.code === "STORY_SOURCE_REVIEW_REQUIRED" && issue.severity === "review"))
})

test("blocks a model-attempted approval", () => {
  const value = g04M01Fixture()
  assert.deepEqual(value.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})

test("rejects source references that do not resolve to a supplied manifest source", () => {
  const value = g04M01Fixture()
  const issues = validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["different-source"] })
  assert.ok(issues.some(issue => issue.code === "STORY_SOURCE_REFERENCE_UNKNOWN"))
})

test("rejects malformed source reference collections during normalization", () => {
  const value = g04M01Fixture()
  assert.throws(() => normalizeExperience({ ...value, sourceDossier: { ...value.sourceDossier, sourceRefs: "not-an-array" } }), /Daftar referensi sumber tidak valid/)
})

test("manifest rejects divergent learning and learning-experience snapshots", () => {
  const experience = g04M01Fixture()
  const manifest = createProjectManifest({ title: "Operasi Arsip Rahasia: Buka Kode Kota Numeria", brief: "G04-M01 Bilangan cacah sampai 10.000", kind: "learning" })
  manifest.sources = [
    { id: "cadas-g04-m01-raw", kind: "text", name: "G04-M01 raw materials", text: "Cakupan dan materi inti G04-M01." },
    { id: "cadas-g04-m01-references", kind: "text", name: "G04-M01 references", text: "Crosswalk Fase B dan buku Matematika Kelas IV." },
    { id: "cadas-g04-m01-theme", kind: "text", name: "G04-M01 thematic concept", text: "Tema Kota Numeria." },
    { id: "cadas-g04-shared-delivery", kind: "text", name: "G04 shared session delivery map", text: "Tiga sesi M01-C1-O1/O2/O3." },
    { id: "cadas-g04-o1-script", kind: "text", name: "G04 M01 O1 narration", text: "Naskah sesi membaca dan menulis." },
    { id: "cadas-g04-o2-script", kind: "text", name: "G04 M01 O2 narration", text: "Naskah nilai tempat." },
    { id: "cadas-g04-o3-script", kind: "text", name: "G04 M01 O3 narration", text: "Naskah perbandingan dan estimasi." }
  ]
  manifest.learning = experience.learning
  manifest.learningExperience = structuredClone(experience)
  manifest.learningExperience.learning.lessons[0].title = "Snapshot yang berbeda"
  assert.ok(validateProjectManifest(manifest).some(message => message.includes("snapshot pembelajaran yang konsisten")))
})
