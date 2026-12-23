import type { LearningExperience } from "../domain/learning-experience"
import type { ProjectSource } from "../domain/project-manifest"
import {
  G04_M01_LEARNING_EXPERIENCE,
  G04_M01_SOURCE_RECORDS,
  G04_M01_SOURCE_SUMMARY,
  G04_M01_TITLE
} from "./g04-m01-learning.ts"

export type G04ChapterCode = "G04-M01" | "G04-M02" | "G04-M03" | "G04-M04" | "G04-M05" | "G04-M06" | "G04-M07" | "G04-M08" | "G04-M09"

export interface G04ChapterSeed {
  code: G04ChapterCode
  title: string
  studentTitle: string
  theme: string
  guide: string
  scope: string
  boundary: string
  sourceStatus: "crosswalk-verified" | "draft-from-mapping"
  onlineSessions: number
  manualSessions: number
  experience: LearningExperience
  sources: ProjectSource[]
  sourceSummary: string
}

const baseUrl = "https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd"

function source(code: string, id: string, name: string, file: string): ProjectSource {
  return { id, kind: "url", name, uri: `${baseUrl}/${code.toLowerCase()}/${file}` }
}

function delivery(
  id: string,
  objective: string,
  guidedActivity: string,
  independentPractice: string,
  transferTask: string,
  hints: [string, string, string],
  feedback: string,
  evidence: string,
  videoId?: string
) {
  return { id, mode: "online" as const, objective, ...(videoId ? { videoId } : {}), guidedActivity, independentPractice, transferTask, hints, feedback, evidence }
}

function hintStages(values: string[]): [string, string, string] {
  if (values.length !== 3 || values.some(value => typeof value !== "string" || !value.trim())) {
    throw new Error("Setiap sesi G04 wajib memiliki tepat tiga hint bertahap.")
  }
  return [values[0], values[1], values[2]]
}

function chapterExperience(input: {
  code: Exclude<G04ChapterCode, "G04-M01">
  title: string
  theme: string
  premise: string
  learnerRole: string
  guide: string
  visualDirection: string
  objectives: string[]
  lessons: Array<{ title: string; content: string; objective: string; explanation: string; example: string; practice: string }>
  assessments: Array<{ prompt: string; answer: string; explanation: string; objective: string }>
  sessions: Array<{ id: string; title: string; objective: string; outline: string; duration: number; guided: string; independent: string; transfer: string; hints: string[]; feedback: string; evidence: string }>
  manualSessions?: Array<{ id: string; objective: string; guided: string; hints: string[]; feedback: string; evidence: string }>
  scope: string
  boundary: string
}): LearningExperience {
  const lessons = input.lessons.map((lesson, index) => ({
    id: `${input.code.toLowerCase()}-lesson-${index + 1}`,
    title: lesson.title,
    content: lesson.content,
    objectives: [lesson.objective],
    activities: [
      { id: `${input.code.toLowerCase()}-l${index + 1}-explain`, type: "explanation" as const, title: "Pahami konsep", content: lesson.explanation },
      { id: `${input.code.toLowerCase()}-l${index + 1}-example`, type: "example" as const, title: "Contoh terarah", content: lesson.example },
      { id: `${input.code.toLowerCase()}-l${index + 1}-practice`, type: "practice" as const, title: "Latihan misi", content: lesson.practice }
    ]
  }))
  const videoPlan = input.sessions.map(session => ({
    id: `V-${input.code}-${session.id.replace(/^M[0-9][0-9]-/, "")}`,
    title: session.title,
    objective: session.objective,
    narrationOutline: session.outline,
    durationMinutes: session.duration
  }))
  const deliveryPlan = [
    ...input.sessions.map(session => ({
      id: session.id,
      mode: "online" as const,
      objective: session.objective,
      videoId: `V-${input.code}-${session.id.replace(/^M[0-9][0-9]-/, "")}`,
      guidedActivity: session.guided,
      independentPractice: session.independent,
      transferTask: session.transfer,
      hints: hintStages(session.hints),
      feedback: session.feedback,
      evidence: session.evidence
    })),
    ...(input.manualSessions ?? []).map(session => ({
      id: session.id,
      mode: "teacher-clinic" as const,
      objective: session.objective,
      guidedActivity: session.guided,
      independentPractice: session.guided,
      transferTask: session.guided,
      hints: hintStages(session.hints),
      feedback: session.feedback,
      evidence: session.evidence
    }))
  ]
  const sourceRefs = ["raw", "references", "theme"].map(kind => ({
    sourceId: `cadas-${input.code.toLowerCase()}-${kind}`,
    locator: kind === "raw" ? "raw-materials.md: cakupan dan materi inti" : kind === "references" ? "references.md: source crosswalk dan batas materi" : "thematic-concept.md: cerita, visual, dan alur sesi",
    claim: kind === "raw" ? "Materi inti dan contoh pembelajaran untuk bab ini." : kind === "references" ? "Pemetaan sumber, fase, dan batas cakupan." : "Tema siswa, tokoh, mekanik, dan urutan pembelajaran."
  }))
  return {
    learning: {
      subject: "Matematika",
      grade: "Kelas 4 SD",
      curriculum: "Kurikulum Merdeka — Fase B",
      language: "id",
      objectives: input.objectives,
      lessons,
      assessment: input.assessments.map((item, index) => ({
        id: `${input.code.toLowerCase()}-assessment-${index + 1}`,
        type: "short-answer",
        prompt: item.prompt,
        correctAnswer: item.answer,
        explanation: item.explanation
      }))
    },
    sourceDossier: {
      scope: input.scope,
      sourceBasis: [
        `CADAS ${input.code} raw-materials.md (materi kerja berdasarkan mapping).`,
        `CADAS ${input.code} references.md (pemetaan dan crosswalk sumber).`
      ],
      sourceRefs,
      assumptions: ["Contoh asesmen merupakan adaptasi materi kerja CADAS dan dapat diedit; bukan kutipan verbatim dari buku teks."],
      verificationNeeded: [input.boundary]
    },
    thematicConcept: {
      title: input.theme,
      premise: input.premise,
      learnerRole: input.learnerRole,
      guideCharacter: input.guide,
      visualDirection: input.visualDirection,
      mechanics: input.objectives.slice(0, 3).map(objective => ({
        objective,
        interaction: "Gunakan representasi konkret, pecahkan contoh baru, lalu jelaskan alasan.",
        feedback: "Tampilkan langkah, representasi, dan alasan; bukan hanya tanda benar atau salah."
      }))
    },
    videoPlan,
    deliveryPlan,
    releaseGates: { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" }
  }
}

const M02: G04ChapterSeed = (() => {
  const code = "G04-M02"
  const title = "Penjumlahan dan pengurangan sampai 1.000"
  const studentTitle = "Misi Gudang Numeria: Selamatkan Persediaan Kota!"
  const theme = studentTitle
  const scope = "Makna penjumlahan/pengurangan, strategi mental, algoritma, regrouping, estimasi, serta soal cerita satu dan dua langkah sampai 1.000."
  const boundary = "Draft rinci dioperasionalkan dari mapping CADAS dan crosswalk buku kelas IV Bab 1 E–F; kompensasi 199+36=200+36−1 adalah kandidat strategi, belum dinyatakan sebagai shortcut yang disetujui."
  const objectives = [
    "Menjelaskan makna penjumlahan dan pengurangan sebagai perubahan atau selisih kuantitas.",
    "Menyelesaikan penjumlahan dan pengurangan sampai 1.000 dengan nilai tempat dan regrouping.",
    "Memilih strategi hitung mental atau tertulis, mengestimasi, dan menyelesaikan soal cerita satu atau dua langkah."
  ]
  const sessions = [
    { id: "M02-C1-O1", title: "Gudang Menerima Kiriman", objective: objectives[0], outline: "Model stok awal, barang masuk dan barang keluar; pilih operasi dari hubungan kuantitas.", duration: 6, guided: "Gudang memiliki 286 paket dan menerima 147 paket. Nyatakan perubahan stok.", independent: "Toko memiliki 325 buku lalu menerima 118 buku.", transfer: "Jelaskan kapan pengurangan menunjukkan selisih, bukan barang yang diambil.", hints: ["Tentukan kuantitas awal dan perubahan.", "Tanyakan apakah jumlah bertambah atau berkurang.", "Tuliskan operasi dan satuan benda."], feedback: "Penjumlahan menggabungkan/menambah; pengurangan dapat mengambil, mencari sisa, atau mencari selisih.", evidence: "Pemilihan operasi disertai model perubahan." },
    { id: "M02-C1-O2", title: "Bengkel Regrouping", objective: objectives[1], outline: "248+135 dengan nilai tempat dan 402−178 lewat pertukaran 1 ratusan menjadi 10 puluhan lalu 1 puluhan menjadi 10 satuan.", duration: 5, guided: "Uraikan 248+135 per ratusan, puluhan dan satuan.", independent: "Hitung 704−281 dan tunjukkan regrouping bila diperlukan.", transfer: "Jelaskan mengapa 402−178 tidak cukup dengan menyebut 'meminjam angka'.", hints: ["Pisahkan ratusan, puluhan dan satuan.", "Tukar satu unit tempat besar menjadi sepuluh unit tempat di sebelah kanan.", "Gabungkan nilai tempat dan periksa hasil."], feedback: "Regrouping adalah pertukaran nilai, bukan memindahkan digit tanpa makna.", evidence: "Prosedur nilai tempat yang benar." },
    { id: "M02-C1-O3", title: "Audit Strategi dan Stok", objective: objectives[2], outline: "Estimasi 398+205 sekitar 600, hasil tepat 603; kompensasi 199+36=200+36−1 hanya bila koreksi dijelaskan.", duration: 6, guided: "Perkirakan 398+205 lalu hitung tepat.", independent: "Gudang 385 kotak menerima 168 dan mengirim 219.", transfer: "Tentukan stok akhir dan jelaskan data yang tidak dibutuhkan dalam soal variasi.", hints: ["Bulatkan ke bilangan yang mudah dihitung untuk estimasi.", "Lakukan operasi tepat secara terpisah.", "Bandingkan hasil tepat dengan estimasi."], feedback: "Estimasi memeriksa kewajaran; kompensasi harus mempertahankan kesetaraan dengan koreksi yang tepat.", evidence: "Ketepatan operasi, estimasi, dan alasan." },
    { id: "M02-C2-O1", title: "Dua Arah Perubahan", objective: objectives[0], outline: "Bandingkan cerita mengambil, sisa, dan selisih; kata kunci saja tidak menentukan operasi.", duration: 6, guided: "Bandingkan stok 430 dan 285; temukan selisih.", independent: "Sebuah toko memiliki 520 tiket dan menjual 175 tiket.", transfer: "Buat dua cerita berbeda yang sama-sama menggunakan pengurangan.", hints: ["Apa yang diketahui dan apa yang ditanyakan?", "Apakah cerita menggambarkan perubahan atau perbandingan?", "Pilih operasi yang sesuai dengan hubungan kuantitas."], feedback: "Makna pengurangan bergantung konteks; jangan hanya mencari kata 'lebih' atau 'sisa'.", evidence: "Penjelasan dua makna pengurangan." },
    { id: "M02-C2-O2", title: "Strategi Mental yang Setara", objective: objectives[2], outline: "Kompensasi 503−198=503−200+2 dan non-contoh 199+36≠200+36 tanpa koreksi.", duration: 5, guided: "Hitung 700−299 dengan kompensasi.", independent: "Bandingkan cara mental dan bersusun pada 326+142.", transfer: "Pilih metode yang paling mudah untuk bilangan baru dan jelaskan mengapa.", hints: ["Cari bilangan bulat yang dekat.", "Catat berapa perubahan yang dilakukan.", "Koreksi hasil dengan arah dan besar perubahan yang sama."], feedback: "Kompensasi mengubah bilangan dan wajib mengoreksi perubahan itu; gunakan algoritma tertulis bila lebih jelas.", evidence: "Kebenaran dan penjelasan strategi." },
    { id: "M02-C2-O3", title: "Misi Persediaan Dua Langkah", objective: objectives[2], outline: "Soal stok masuk lalu keluar: rencanakan urutan operasi dan verifikasi dengan estimasi.", duration: 6, guided: "Gudang 385 paket, menerima 168, mengirim 219.", independent: "Buat model dua langkah dari konteks jumlah baru.", transfer: "Jelaskan strategi dan cek apakah hasil masuk akal.", hints: ["Tulis urutan kejadian.", "Hitung jumlah setelah perubahan pertama.", "Lanjutkan perubahan kedua dan periksa kewajaran."], feedback: "Ikuti kronologi perubahan kuantitas dan pertahankan satuan.", evidence: "Urutan operasi dan pemeriksaan." }
  ]
  const manualSessions = [
    {id:"M02-C1-MANUAL",objective:objectives[2],guided:"Klinik: selesaikan cerita satu dan dua langkah dengan konteks stok baru.",hints:["Baca pertanyaan akhir.","Tulis perubahan secara berurutan.","Periksa hasil dengan estimasi."],feedback:"Klinik menguji transfer dan penjelasan strategi.",evidence:"Strategi mandiri dan pemeriksaan."},
    {id:"M02-C2-MANUAL",objective:objectives[2],guided:"Klinik: buat soal perubahan kuantitas dan tukarkan untuk dipecahkan.",hints:["Tentukan kuantitas awal.","Tambahkan perubahan masuk dan keluar.","Cek dengan operasi balik atau estimasi."],feedback:"Periksa semua perubahan dan satuan.",evidence:"Komunikasi model masalah."}
  ]
  const exp=chapterExperience({code,title,theme,premise:"Di Kota Numeria, persediaan berubah karena kiriman masuk dan kebutuhan warga. Codebreaker membantu petugas gudang mencatat stok yang benar.",learnerRole:"Pengelola gudang junior",guide:"Nara",visualDirection:"Gudang cerah dengan rak, kartu stok masuk/keluar dan bundel satuan.",objectives,scope,boundary,manualSessions,lessons:[
    {title:"Makna Penjumlahan dan Pengurangan",content:"Penjumlahan menggabungkan atau menambah kuantitas. Pengurangan dapat berarti mengambil, mencari sisa, atau mencari selisih.",objective:objectives[0],explanation:"Modelkan stok awal, barang masuk dan barang keluar sebelum memilih operasi.",example:"Gudang 286 paket menerima 147 paket, lalu mengirim 95 paket: 286+147−95=338.",practice:"Buat model cerita stok baru dan jelaskan arti operasi."},
    {title:"Nilai Tempat dan Regrouping",content:"Hitung per ratusan, puluhan dan satuan. Regrouping berarti menukar 10 satuan menjadi 1 puluhan atau 10 puluhan menjadi 1 ratusan.",objective:objectives[1],explanation:"Tunjukkan pertukaran bundel nilai tempat; hindari istilah meminjam tanpa makna.",example:"248+135=300+70+13=383; 402−178 memerlukan pertukaran dua tahap dan hasilnya 224.",practice:"Hitung 704−281 dengan uraian nilai tempat."},
    {title:"Strategi Mental, Estimasi dan Soal Cerita",content:"Pilih strategi sesuai bilangan, estimasikan hasil, lalu periksa kewajarannya. Kompensasi hanya digunakan dengan koreksi setara.",objective:objectives[2],explanation:"Estimasi bukan hasil tepat; gunakan sebagai pemeriksaan kewajaran.",example:"398+205≈400+200=600; hasil tepat 603. 199+36=200+36−1=235.",practice:"Selesaikan cerita stok dua langkah dan jelaskan metode serta pemeriksaan."}
  ],assessments:[
    {prompt:"Hitung 326+142 dengan uraian nilai tempat.",answer:"468",explanation:"300+100, 20+40, 6+2." ,objective:objectives[1]},
    {prompt:"Hitung 704−281.",answer:"423",explanation:"Kurangi per nilai tempat dengan regrouping sesuai kebutuhan.",objective:objectives[1]},
    {prompt:"Gudang memiliki 385 paket, menerima 168 lalu mengirim 219. Berapa sisa paket?",answer:"334 paket",explanation:"385+168−219=334.",objective:objectives[2]}
  ],sessions})
  return {code,title,studentTitle,theme,guide:"Nara",scope,boundary,sourceStatus:"crosswalk-verified",onlineSessions:6,manualSessions:2,experience:exp,sources:[
    source(code,"cadas-g04-m02-raw","CADAS G04-M02 — Raw Materials","raw-materials.md"),
    source(code,"cadas-g04-m02-references","CADAS G04-M02 — References","references.md"),
    source(code,"cadas-g04-m02-theme","CADAS G04-M02 — Thematic Concept","thematic-concept.md")
  ],sourceSummary:`${code} — ${title}. Sumber rinci dioperasionalkan dari mapping CADAS dan crosswalk buku kelas IV Bab 1 E–F. ${boundary}`}
})()

const M03: G04ChapterSeed = (() => {
  const code = "G04-M03"
  const title = "Perkalian dan pembagian sampai 100"
  const studentTitle = "Pabrik Paket Numeria: Susun, Bagi, Kirim!"
  const objectives = [
    "Memodelkan perkalian sebagai kelompok sama banyak, array, dan penjumlahan berulang sampai 100.",
    "Menjelaskan pembagian partitif dan quotitif melalui benda atau gambar.",
    "Menghubungkan perkalian dan pembagian serta menafsirkan sisa menurut konteks."
  ]
  const sessions=[
    {id:"M03-C1-O1",title:"Lini Produksi Array",objective:objectives[0],outline:"4 kantong × 6 benda = 24; hubungkan kelompok, array dan penjumlahan berulang.",duration:6,guided:"Gambarkan 3 kelompok dengan 8 benda per kelompok.",independent:"Buat array lain yang menunjukkan 24.",transfer:"Jelaskan arti faktor dalam cerita kelompok.",hints:["Tentukan banyak kelompok.", "Hitung isi setiap kelompok.", "Kalikan banyak kelompok dengan isi tiap kelompok."],feedback:"Perkalian menunjukkan jumlah dalam kelompok sama banyak.",evidence:"Array, kelompok dan kalimat perkalian."},
    {id:"M03-C1-O2",title:"Dua Cara Membaca Pembagian",objective:objectives[1],outline:"24 benda dibagi kepada 4 anak (partitif) dibanding 24 benda dikemas 6 per kantong (quotitif).",duration:5,guided:"28 benda dibagi rata ke 4 anak.",independent:"Tentukan berapa kantong isi 6 dari 30 benda.",transfer:"Jelaskan perbedaan pertanyaan 'berapa tiap anak?' dan 'berapa kantong?'.",hints:["Cari apa yang sudah diketahui: jumlah kelompok atau isi kelompok.", "Tentukan apa yang ditanyakan.", "Cocokkan satuan jawaban dengan pertanyaan."],feedback:"Partitif mencari isi tiap kelompok; quotitif mencari banyak kelompok.",evidence:"Makna hasil bagi dan satuan jawaban."},
    {id:"M03-C1-O3",title:"Audit Sisa Paket",objective:objectives[2],outline:"26 benda dikemas 6 per kantong: 4 kantong penuh dan sisa 2; verifikasi 4×6+2=26.",duration:6,guided:"Kelompokkan 26 komponen ke kotak isi 6.",independent:"45 siswa dengan bus isi maksimal 6; tentukan bus penuh dan sisa.",transfer:"Kapan sisa perlu kendaraan/paket tambahan?",hints:["Temukan kelipatan 6 terbesar yang tidak melebihi jumlah.", "Kalikan banyak kelompok penuh dengan isi kelompok.", "Kurangkan dan tafsirkan sisanya sesuai konteks."],feedback:"Sisa bukan otomatis diabaikan; keputusan bergantung pada kebutuhan konteks.",evidence:"Operasi balik dan interpretasi sisa."},
    {id:"M03-C2-O1",title:"Array dalam Cerita Baru",objective:objectives[0],outline:"Buat array dan hubungkan faktor dengan banyak baris dan kolom.",duration:6,guided:"Susun 5 baris dengan 4 benda tiap baris.",independent:"Gambarkan dua array untuk total 24.",transfer:"Jelaskan mengapa 3×8 dan 8×3 memberi total sama tetapi cerita berbeda.",hints:["Gambarkan baris.", "Isi tiap baris dengan jumlah sama.", "Hitung total dan tulis faktor sesuai konteks."],feedback:"Orientasi baris/kolom mengubah interpretasi cerita, meskipun total sama.",evidence:"Representasi dan alasan faktor."},
    {id:"M03-C2-O2",title:"Hubungan Kali dan Bagi",objective:objectives[2],outline:"Jika 4×6=24 maka 24÷4=6 dan 24÷6=4; gunakan perkalian untuk memeriksa pembagian.",duration:5,guided:"Gunakan 5×7=35 untuk menulis dua pembagian.",independent:"Hitung 45÷6 dan tuliskan sisa.",transfer:"Periksa hasil bagi dengan perkalian dan sisa.",hints:["Cari fakta perkalian yang terkait.", "Tentukan banyak kelompok atau isi kelompok.", "Verifikasi: hasil bagi × pembagi + sisa = jumlah awal."],feedback:"Perkalian dan pembagian saling berkaitan; sisa harus membangun kembali jumlah awal.",evidence:"Hubungan operasi dan validasi sisa."},
    {id:"M03-C2-O3",title:"Keputusan Distribusi Numeria",objective:objectives[2],outline:"45 peserta, 7 meja × 6 kursi=42, tersisa 3 peserta; putuskan kebutuhan meja tambahan.",duration:6,guided:"45 peserta dan kursi 6 per meja.",independent:"38 siswa, bus muat 6; tentukan jumlah bus.",transfer:"Jelaskan apakah sisa memerlukan kelompok tambahan.",hints:["Hitung kapasitas kelompok penuh.", "Temukan sisa yang belum tertampung.", "Putuskan sesuai konteks apakah perlu kelompok tambahan."],feedback:"Jika semua peserta harus terakomodasi, sisa memerlukan kelompok tambahan.",evidence:"Keputusan kontekstual dan alasan."}
  ]
  const scope="Array, kelompok sama banyak, penjumlahan berulang, pembagian partitif/quotitif, hubungan kali-bagi, sisa; batas operasi sampai 100."
  const manualSessions = [
    {id:"M03-C1-MANUAL",objective:objectives[2],guided:"Klinik guru: uji pilihan pengelompokan dan makna sisa pada konteks baru.",hints:["Baca konteks dan satuan hasil.","Modelkan kelompok dan sisanya.","Jelaskan keputusan tentang sisa."],feedback:"Klinik manual memeriksa transfer, bukan menambah rumus baru.",evidence:"Penalaran kelompok dan interpretasi sisa."},
    {id:"M03-C2-MANUAL",objective:objectives[2],guided:"Klinik guru: siswa membuat cerita partitif dan quotitif dari bilangan yang sama.",hints:["Pilih jumlah benda.","Tentukan apakah yang dicari isi atau banyak kelompok.","Periksa dengan perkalian."],feedback:"Dua konteks pembagian dapat memiliki bilangan yang sama tetapi pertanyaan berbeda.",evidence:"Penjelasan dua makna pembagian."}
  ]
  const boundary="Batas M03 dipertahankan sampai 100 menurut CP Fase B dan textbook crosswalk; jangan memperluas ke 1.000 sebelum perbedaan redaksi dokumen panduan diselesaikan."
  const exp=chapterExperience({code,title,theme:studentTitle,premise:"Pabrik Numeria harus mengisi kotak dengan jumlah benda yang sama, membagi pesanan ke beberapa tim, dan mencatat barang tersisa.",learnerRole:"Perancang lini paket",guide:"Dira",visualDirection:"Pabrik mini cerah, array titik yang akurat, kotak paket dan meja distribusi.",objectives,scope,boundary,manualSessions,lessons:[
    {title:"Kelompok Sama Banyak dan Array",content:"Perkalian menghitung total dalam kelompok yang isinya sama. Array menampilkan baris dan kolom.",objective:objectives[0],explanation:"Mulai dari benda konkret, kelompokkan, lalu gambar array sebelum menulis simbol.",example:"4 kantong berisi 6 benda: 6+6+6+6=24=4×6.",practice:"Gambarkan 3 kelompok dengan 8 benda per kelompok."},
    {title:"Pembagian Partitif dan Quotitif",content:"Partitif mencari isi tiap kelompok; quotitif mencari banyak kelompok dengan isi tetap.",objective:objectives[1],explanation:"Baca pertanyaan akhir untuk mengetahui jumlah kelompok atau isi kelompok yang sudah diketahui.",example:"24 dibagi rata kepada 4 anak berarti 6 per anak; 24 benda ke kantong isi 6 berarti 4 kantong.",practice:"Buat dua cerita pembagian yang pertanyaannya berbeda."},
    {title:"Hubungan Kali-Bagi dan Sisa",content:"Gunakan perkalian untuk memeriksa pembagian dan tafsirkan sisa sesuai konteks.",objective:objectives[2],explanation:"Sisa dapat diabaikan, dibagikan lagi, atau memerlukan kelompok tambahan bergantung pertanyaan.",example:"26÷6=4 sisa 2; 4×6+2=26.",practice:"Selesaikan soal bus atau paket yang mungkin menyisakan peserta/benda."}
  ],assessments:[
    {prompt:"Gambarkan 3 kelompok, masing-masing berisi 8 benda. Tuliskan kalimat perkaliannya.",answer:"3×8=24",explanation:"Tiga kelompok dengan delapan benda setiap kelompok.",objective:objectives[0]},
    {prompt:"28 benda dibagi rata kepada 4 anak. Berapa tiap anak menerima?",answer:"7 benda",explanation:"28÷4=7 secara partitif.",objective:objectives[1]},
    {prompt:"26 benda dimasukkan ke kantong berisi 6. Berapa kantong penuh dan berapa sisanya?",answer:"4 kantong penuh, sisa 2 benda",explanation:"4×6+2=26; sisa ditafsirkan menurut kebutuhan.",objective:objectives[2]}
  ],sessions})
  return {code,title,studentTitle,theme:studentTitle,guide:"Dira",scope,boundary,sourceStatus:"crosswalk-verified",onlineSessions:6,manualSessions:2,experience:exp,sources:[
    source(code,"cadas-g04-m03-raw","CADAS G04-M03 — Raw Materials","raw-materials.md"),
    source(code,"cadas-g04-m03-references","CADAS G04-M03 — References","references.md"),
    source(code,"cadas-g04-m03-theme","CADAS G04-M03 — Thematic Concept","thematic-concept.md")
  ],sourceSummary:`${code} — ${title}. Draft materi dari mapping CADAS; cakupan tetap sampai 100 menurut CP Fase B dan crosswalk buku. ${boundary}`}
})()

const M04: G04ChapterSeed = (() => {
  const code = "G04-M04"
  const title = "Faktor, kelipatan, pola, nilai belum diketahui"
  const studentTitle = "Kota Numeria: Festival Pola dan Mesin Kelipatan"
  const objectives = [
    "Menentukan faktor sederhana melalui pasangan perkalian dan pembagian tanpa sisa.",
    "Mengenali kelipatan dan pola berulang melalui lompatan atau kelompok sama banyak.",
    "Melanjutkan pola aditif dan menentukan nilai yang belum diketahui dalam kalimat matematika."
  ]
  const sessions=[
    {id:"M04-C1-O1",title:"Peta Pasangan Faktor",objective:objectives[0],outline:"Susun 12 kursi sebagai 1×12, 2×6, dan 3×4; faktor adalah pembagi tanpa sisa.",duration:6,guided:"Tentukan apakah 6 faktor dari 30.",independent:"Tuliskan pasangan faktor positif 18.",transfer:"Jelaskan mengapa 5 bukan faktor 12.",hints:["Cari pasangan perkalian yang hasilnya bilangan target.", "Uji pembagian tanpa sisa.", "Catat semua pasangan tanpa mengulang pasangan yang sama."],feedback:"Faktor membagi tepat tanpa sisa; jangan memasukkan bilangan yang bukan pasangan pembentuk target.",evidence:"Pasangan faktor dan alasan."},
    {id:"M04-C1-O2",title:"Jadwal Lampu Kelipatan",objective:objectives[1],outline:"Kelipatan 4: 4,8,12,16,20 melalui lompatan sama pada garis bilangan.",duration:5,guided:"Tuliskan lima kelipatan positif pertama dari 7.",independent:"Bandingkan daftar faktor 4 dengan kelipatan 4.",transfer:"Jelaskan beda faktor dan kelipatan dengan contoh baru.",hints:["Mulai dari bilangan yang dilompati.", "Tambahkan bilangan yang sama setiap langkah.", "Periksa apakah kamu sedang mencari pembagi atau hasil perkalian."],feedback:"Faktor adalah pembagi tepat; kelipatan adalah hasil perkalian berulang.",evidence:"Kelipatan dan pembedaan istilah."},
    {id:"M04-C1-O3",title:"Kode Pola dan Kotak Kosong",objective:objectives[2],outline:"Pola 5,8,11,14 bertambah 3; persamaan 27+□=40 menghasilkan 13.",duration:6,guided:"Lengkapi 4,9,14,__ dan jelaskan selisih tetap.",independent:"Lengkapi 27+□=40 dan periksa.",transfer:"Buat pola menurun baru dengan selisih tetap.",hints:["Bandingkan dua suku berurutan.", "Uji selisih pada langkah berikut.", "Substitusikan nilai kotak kembali ke kalimat matematika."],feedback:"Aturan pola harus konsisten lebih dari satu langkah; nilai kotak harus membuat persamaan benar.",evidence:"Aturan pola, nilai hilang, dan pemeriksaan."}
  ]
  const scope="Faktor dan kelipatan sederhana; pola gambar/objek dan pola bilangan membesar/mengecil berbasis tambah-kurang; nilai yang belum diketahui."
  const boundary="Tidak termasuk faktorisasi prima formal, KPK/FPB algoritmik, pangkat, aljabar formal atau bilangan negatif; pasangan faktor bertemu hanya kandidat pendekatan visual, bukan shortcut yang disetujui."
  const manualSessions = [
    {id:"M04-C1-MANUAL",objective:objectives[2],guided:"Klinik: jelaskan pola bilangan baru dan verifikasi nilai kotak dalam persamaan.",hints:["Cari perubahan antar suku.","Uji aturan pada lebih dari satu langkah.","Substitusikan nilai kotak."],feedback:"Pola harus konsisten dan persamaan harus bernilai benar.",evidence:"Aturan pola dan nilai hilang."}
  ]
  const exp=chapterExperience({code,title,theme:studentTitle,premise:"Festival Kota Numeria membutuhkan susunan kursi, lampu berkedip, dan pola ubin yang konsisten. Pattern Engineer membantu Bima memperbaiki kode yang hilang.",learnerRole:"Pattern Engineer",guide:"Bima",visualDirection:"Festival Numeria yang cerah, kursi tersusun array, lampu pada garis bilangan, dan ubin berpola.",objectives,scope,boundary,manualSessions,lessons:[
    {title:"Faktor melalui Pasangan Susunan",content:"Faktor adalah bilangan yang membagi bilangan target tepat tanpa sisa.",objective:objectives[0],explanation:"Gunakan pasangan perkalian atau array untuk menemukan semua cara membentuk target.",example:"12 dapat dibentuk oleh 1×12, 2×6 dan 3×4; faktor positifnya 1,2,3,4,6,12.",practice:"Uji apakah 6 faktor dari 30 dan tulis semua faktor 18."},
    {title:"Kelipatan dan Lompatan Berulang",content:"Kelipatan muncul dari hasil mengalikan bilangan dengan 1,2,3, dan seterusnya.",objective:objectives[1],explanation:"Gunakan garis bilangan atau kelompok untuk menunjukkan lompatan yang sama.",example:"Kelipatan positif 4 adalah 4,8,12,16,20,...; faktor 4 hanya 1,2,4.",practice:"Tuliskan lima kelipatan positif pertama dari 7."},
    {title:"Pola Aditif dan Nilai Hilang",content:"Pola aditif membesar atau mengecil dengan perubahan tetap. Kotak kosong harus memenuhi hubungan matematika.",objective:objectives[2],explanation:"Bandingkan selisih pada beberapa langkah dan periksa jawaban dengan substitusi.",example:"5,8,11,14 bertambah 3; 27+□=40 berarti □=13.",practice:"Lengkapi 31,27,23,__ dan periksa persamaan baru."}
  ],assessments:[
    {prompt:"Tuliskan semua faktor positif dari 18.",answer:"1, 2, 3, 6, 9, 18",explanation:"Pasangan 1×18, 2×9, 3×6.",objective:objectives[0]},
    {prompt:"Tuliskan lima kelipatan positif pertama dari 7.",answer:"7, 14, 21, 28, 35",explanation:"Hasil 7×1 sampai 7×5.",objective:objectives[1]},
    {prompt:"Lengkapi 27+□=40 dan periksa jawabanmu.",answer:"13",explanation:"27+13=40.",objective:objectives[2]}
  ],sessions})
  return {code,title,studentTitle,theme:studentTitle,guide:"Bima",scope,boundary,sourceStatus:"crosswalk-verified",onlineSessions:3,manualSessions:1,experience:exp,sources:[
    source(code,"cadas-g04-m04-raw","CADAS G04-M04 — Raw Materials","raw-materials.md"),
    source(code,"cadas-g04-m04-references","CADAS G04-M04 — References","references.md"),
    source(code,"cadas-g04-m04-theme","CADAS G04-M04 — Thematic Concept","thematic-concept.md")
  ],sourceSummary:`${code} — ${title}. Draft berbasis mapping CADAS. ${boundary}`}
})()

const M05: G04ChapterSeed = (() => {
  const code = "G04-M05"
  const title = "Pecahan awal, desimal, persen"
  const studentTitle = "Studio Rasa Numeria: Resep, Potongan, dan 100 Kotak"
  const objectives = [
    "Menjelaskan pecahan sebagai bagian dari satu keseluruhan yang dibagi menjadi bagian sama besar.",
    "Membandingkan pecahan dengan penyebut dan keseluruhan yang sama serta menunjukkan pecahan senilai.",
    "Menghubungkan pecahan terpilih dengan desimal persepuluhan/perseratusan dan persen melalui model konkret."
  ]
  const sessions=[
    {id:"M05-C1-O1",title:"Studio Potong Sama",objective:objectives[0],outline:"Tampilkan 3/4 pada strip dengan empat bagian sama; bandingkan dengan potongan yang tidak sama besar.",duration:6,guided:"Sebuah pita dibagi 4 bagian sama dan 3 diwarnai; tulis pecahannya.",independent:"Gambarkan 1/2 pada strip yang sama panjang.",transfer:"Jelaskan mengapa bagian yang tidak sama besar tidak dapat disebut perempat.",hints:["Periksa apakah keseluruhan sama.", "Hitung banyak bagian sama besar.", "Pembilang adalah bagian yang dipilih; penyebut jumlah seluruh bagian."],feedback:"Pecahan harus memakai bagian yang sama besar dari satu keseluruhan.",evidence:"Model dan penjelasan pembilang/penyebut."},
    {id:"M05-C1-O2",title:"Cermin Pecahan",objective:objectives[1],outline:"Bandingkan 5/8 dan 3/8 pada strip sama; tunjukkan 1/2=2/4=4/8.",duration:5,guided:"Bandingkan 5/8 dan 3/8 pada keseluruhan sama.",independent:"Lengkapi 1/2=__/8 dengan model.",transfer:"Tunjukkan bahwa 2/4 dan 3/6 sama pada dua pita sama panjang.",hints:["Pastikan kedua keseluruhan sama panjang.", "Pastikan penyebut sama sebelum membandingkan pembilang.", "Untuk pecahan senilai, bagi setiap bagian dengan cara yang sama tanpa mengubah panjang arsiran."],feedback:"Bandingkan pembilang hanya bila penyebut dan keseluruhan sama; pecahan senilai menunjukkan panjang/nilai yang sama.",evidence:"Alasan berbasis strip pecahan."},
    {id:"M05-C1-O3",title:"Jembatan 100 Kotak",objective:objectives[2],outline:"Arsir 25 dari 100 kotak: 25/100=0,25=25%; jelaskan persen sebagai per seratus.",duration:6,guided:"Kisi 100 kotak dengan 25 diarsir.",independent:"Hubungkan 0,5 dengan 1/2 dan 50%.",transfer:"Tunjukkan 3/4 sebagai 75/100 melalui model.",hints:["Tentukan banyak bagian yang diarsir dari 100.", "Baca per seratus sebagai persen.", "Hubungkan desimal hanya pada model persepuluhan atau perseratusan yang ditampilkan."],feedback:"25 dari 100 adalah 25/100 atau 25%; 0,25 menunjukkan dua puluh lima perseratus.",evidence:"Model kisi dan relasi pecahan-desimal-persen."},
    {id:"M05-C2-O1",title:"Bagian Sama Besar",objective:objectives[0],outline:"Periksa keseluruhan dan bagian; tunjukkan 1/2,1/3,1/4,1/8 pada strip identik.",duration:6,guided:"Pilih gambar yang benar-benar menunjukkan 1/3.",independent:"Gambarkan 1/4 dengan empat bagian sama.",transfer:"Bandingkan ukuran bagian saat keseluruhan dibagi 2 atau 8.",hints:["Pilih satu keseluruhan.", "Pastikan setiap bagian berukuran sama.", "Tentukan berapa bagian dipilih dari seluruh bagian."],feedback:"Penyebut menunjukkan jumlah bagian sama besar; semakin banyak bagiannya, semakin kecil tiap bagian.",evidence:"Representasi bagian dan keseluruhan."},
    {id:"M05-C2-O2",title:"Pecahan Senilai",objective:objectives[1],outline:"Lipat strip 1/2 menjadi 2/4 lalu 4/8; jelaskan panjang arsiran tetap.",duration:5,guided:"Lengkapi 1/3=__/6 dengan membagi tiap bagian menjadi dua.",independent:"Tunjukkan dua pecahan yang senilai dengan 1/2.",transfer:"Tolak aturan salah yang menambah angka sama pada pembilang dan penyebut.",hints:["Mulai dari strip dengan nilai yang sama.", "Bagi setiap bagian ke jumlah potongan yang sama.", "Periksa bahwa panjang arsiran tidak berubah."],feedback:"Pecahan senilai mempertahankan nilai; jangan menambah angka yang sama pada pembilang dan penyebut.",evidence:"Model dan alasan kesetaraan."},
    {id:"M05-C2-O3",title:"100 Kotak dan Persen",objective:objectives[2],outline:"Hubungkan 1/10=0,1=10% dan 1/4=0,25=25% melalui kisi.",duration:6,guided:"Kisi 100 kotak: 50 diarsir.",independent:"Tulis representasi 10 dari 100 dan 75 dari 100.",transfer:"Jelaskan mengapa tidak semua pecahan memiliki desimal berhenti.",hints:["Hitung bagian dari 100.", "Ubah menjadi per seratus.", "Baca persentase sebagai jumlah per seratus."],feedback:"Persen adalah per seratus; jangan mengklaim semua pecahan menjadi desimal berhenti.",evidence:"Relasi model dan notasi."}
  ]
  const scope="Pecahan satuan dan penyebut sama, pecahan senilai, serta hubungan konkret pecahan-desimal-perseratusan/persen."
  const manualSessions = [
    {id:"M05-C1-MANUAL",objective:objectives[1],guided:"Klinik guru: audit model potongan yang tidak sama besar dan bandingkan alasan siswa.",hints:["Pastikan satu keseluruhan.","Periksa ukuran setiap bagian.","Minta siswa membuktikan dengan strip."],feedback:"Pecahan harus menunjukkan bagian sama besar dari satu keseluruhan.",evidence:"Diagnosis miskonsepsi bagian dan keseluruhan."},
    {id:"M05-C2-MANUAL",objective:objectives[2],guided:"Klinik guru: siswa menjelaskan hubungan kisi 100 kotak, desimal dan persen.",hints:["Hitung kotak yang diarsir.","Tuliskan per seratus.","Hubungkan dengan persen."],feedback:"Persen menunjukkan banyak bagian per seratus.",evidence:"Representasi dan komunikasi."}
  ]
  const boundary="Jangan membandingkan pecahan beda penyebut dengan algoritma formal atau mengajarkan rumus diskon/rasio; keseluruhan harus sama dan model konkret diutamakan."
  const exp=chapterExperience({code,title,theme:studentTitle,premise:"Studio kuliner Numeria harus membagi resep dan hiasan secara adil. Recipe Designer memastikan potongan sama besar lalu menerjemahkan arsiran ke 100 kotak.",learnerRole:"Recipe Designer",guide:"Lila",visualDirection:"Studio cerah dengan pita pecahan, bentuk kue generik, strip dan kisi 10×10.",objectives,scope,boundary,manualSessions,lessons:[
    {title:"Pecahan sebagai Bagian Keseluruhan",content:"Penyebut menyatakan banyak bagian sama besar; pembilang menyatakan bagian yang dipilih.",objective:objectives[0],explanation:"Pastikan keseluruhan sama dan setiap potongan sama besar sebelum memberi nama pecahan.",example:"Tiga dari empat bagian sama besar adalah 3/4.",practice:"Gambarkan 1/2 dan 1/4 pada keseluruhan yang sama."},
    {title:"Penyebut Sama dan Pecahan Senilai",content:"Jika penyebut dan keseluruhan sama, pembilang lebih besar berarti bagian terpilih lebih banyak. Pecahan senilai mempertahankan nilai yang sama.",objective:objectives[1],explanation:"Gunakan strip pecahan identik dan lipatan, bukan algoritma beda penyebut.",example:"5/8>3/8 dan 1/2=2/4=4/8.",practice:"Lengkapi 1/3=__/6 dan jelaskan dengan model."},
    {title:"Desimal dan Persen melalui 100 Kotak",content:"Kisi perseratusan menghubungkan pecahan, desimal dan persen pada contoh yang dipelajari.",objective:objectives[2],explanation:"Persen berarti per seratus; tunjukkan arsiran sebelum menulis notasi.",example:"25/100=0,25=25%; 1/2=0,5=50%.",practice:"Arsir 75 dari 100 kotak dan tuliskan representasinya."}
  ],assessments:[
    {prompt:"Sebuah pita dibagi menjadi 4 bagian sama dan 3 bagian diwarnai. Tuliskan pecahannya.",answer:"3/4",explanation:"Tiga dari empat bagian sama besar.",objective:objectives[0]},
    {prompt:"Bandingkan 5/8 dan 3/8 pada keseluruhan yang sama.",answer:"5/8 lebih besar daripada 3/8",explanation:"Penyebut dan keseluruhan sama, sehingga bandingkan pembilang.",objective:objectives[1]},
    {prompt:"Kisi 100 kotak memiliki 25 kotak diarsir. Tuliskan pecahan per seratus dan persen.",answer:"25/100 dan 25%",explanation:"25 dari 100 bagian.",objective:objectives[2]}
  ],sessions})
  return {code,title,studentTitle,theme:studentTitle,guide:"Lila",scope,boundary,sourceStatus:"crosswalk-verified",onlineSessions:6,manualSessions:2,experience:exp,sources:[
    source(code,"cadas-g04-m05-raw","CADAS G04-M05 — Raw Materials","raw-materials.md"),
    source(code,"cadas-g04-m05-references","CADAS G04-M05 — References","references.md"),
    source(code,"cadas-g04-m05-theme","CADAS G04-M05 — Thematic Concept","thematic-concept.md")
  ],sourceSummary:`${code} — ${title}. Materi kerja berbasis mapping; model konkret, keseluruhan sama, dan tanpa algoritma perbandingan beda penyebut. ${boundary}`}
})()

const M06: G04ChapterSeed = (() => {
  const code = "G04-M06"
  const title = "Pengukuran baku dan estimasi"
  const studentTitle = "Ekspedisi Kota Presisi: Ukur, Timbang, Bangun!"
  const objectives=[
    "Memilih alat dan satuan yang sesuai untuk mengukur panjang dan mengubah cm ke m atau m ke cm.",
    "Membandingkan massa dan mengubah kilogram ke gram atau gram ke kilogram.",
    "Mengestimasi luas dengan satuan persegi dan volume dengan kubus satuan."
  ]
  const sessions=[
    {id:"M06-C1-O1",title:"Lab Panjang",objective:objectives[0],outline:"1m=100cm melalui meteran; tunjukkan 3m=300cm dan 450cm=4m50cm.",duration:6,guided:"Ubah 3m menjadi sentimeter.",independent:"Ubah 450cm menjadi meter dan sentimeter.",transfer:"Pilih satuan dan alat untuk meja kelas lalu ukur.",hints:["Pilih satuan sesuai ukuran objek.", "Gunakan 100 cm untuk setiap 1 m.", "Pertahankan nilai saat mengubah satuan."],feedback:"1 meter setara 100 sentimeter; tulis angka dan satuannya.",evidence:"Pemilihan satuan, konversi dan hasil ukur."},
    {id:"M06-C1-O2",title:"Timbangan Cerdas",objective:objectives[1],outline:"1kg=1000g; uraikan 2kg300g menjadi 2300g.",duration:5,guided:"Ubah 2kg300g menjadi gram.",independent:"Bandingkan 1250g dengan 1kg200g.",transfer:"Timbang benda dengan alat aman dan tulis hasil serta satuan.",hints:["Pisahkan kilogram dan gram.", "Setiap kilogram berisi 1000 gram.", "Ubah ke satu satuan sebelum membandingkan."],feedback:"Samakan satuan sebelum operasi atau perbandingan.",evidence:"Kesetaraan massa dan catatan ukur."},
    {id:"M06-C1-O3",title:"Ruang Terukur",objective:objectives[2],outline:"Tutup bidang dengan ubin persegi sama ukuran; isi ruang dengan kubus satuan dan periksa lapisan tersembunyi.",duration:6,guided:"Bidang ditutupi 12 ubin persegi satuan; apa yang dihitung?",independent:"Ruang terisi 8 kubus satuan; apa yang dihitung?",transfer:"Jelaskan beda luas dan volume dengan model.",hints:["Luas menutup permukaan.", "Volume mengisi ruang.", "Gunakan satuan yang sama tanpa celah atau tumpang tindih."],feedback:"Luas adalah penutupan bidang; volume menghitung kubus yang mengisi ruang.",evidence:"Model konkret luas/volume."}
  ]
  const scope="Panjang cm/m, massa g/kg dan hubungan satuan; estimasi luas serta volume dengan satuan persegi dan kubus."
  const boundary="Tidak termasuk rumus luas/keliling formal, konversi kubik kompleks, debit atau volume bangun ruang gabungan. Estimasi nyata harus memakai alat/benda dan hasil ukur aktual."
  const manualSessions = [
    {id:"M06-C1-MANUAL",objective:objectives[2],guided:"Klinik: ukur objek nyata, catat alat, satuan dan estimasi sebelum mengukur.",hints:["Pilih alat dan satuan.","Catat hasil ukur sesuai skala alat.","Bandingkan dengan estimasi dan jelaskan selisih."],feedback:"Estimasi harus dibandingkan dengan pengukuran aktual; jangan mengarang angka.",evidence:"Catatan ukur, estimasi dan alasan."}
  ]
  const exp=chapterExperience({code,title,theme:studentTitle,premise:"Ekspedisi Numeria mengukur jalur, menimbang logistik, menutup denah dengan ubin, dan mengisi ruang dengan kubus.",learnerRole:"Field Measurer",guide:"Raka",visualDirection:"Peta ekspedisi cerah, meteran, timbangan, ubin dan kubus satuan dengan skala konsisten.",objectives,scope,boundary,manualSessions,lessons:[
    {title:"Panjang dan Satuan cm–m",content:"Pilih cm untuk benda kecil dan m untuk jarak lebih panjang. Satu meter sama dengan seratus sentimeter.",objective:objectives[0],explanation:"Gunakan meteran dan tabel satuan besar/kecil; jangan sekadar menggeser koma.",example:"3m=300cm; 450cm=4m50cm.",practice:"Pilih alat/satuan untuk buku, meja dan ruang; lakukan pengukuran nyata bila tersedia."},
    {title:"Massa dan Satuan g–kg",content:"Gunakan timbangan dan benda nyata; satu kilogram setara seribu gram.",objective:objectives[1],explanation:"Samakan satuan sebelum membandingkan massa.",example:"2kg300g=2300g; 1kg200g=1200g.",practice:"Bandingkan 1250g dan 1kg200g serta jelaskan."},
    {title:"Estimasi Luas dan Volume",content:"Luas menutup bidang dengan ubin persegi; volume mengisi ruang dengan kubus satuan.",objective:objectives[2],explanation:"Jangan menggunakan satuan panjang untuk luas atau menghitung hanya kubus yang tampak untuk volume.",example:"12 ubin persegi menghitung luas; 8 kubus satuan menghitung volume.",practice:"Tutupi permukaan model dan isi kotak mini dengan kubus satuan."}
  ],assessments:[
    {prompt:"Ubah 3 meter menjadi sentimeter.",answer:"300 cm",explanation:"3×100 cm.",objective:objectives[0]},
    {prompt:"Ubah 2 kilogram 300 gram menjadi gram.",answer:"2.300 g",explanation:"2.000+300.",objective:objectives[1]},
    {prompt:"Bidang ditutupi 12 ubin persegi sama ukuran. Apa yang diukur?",answer:"Luas, sebanyak 12 satuan persegi",explanation:"Ubin menutup bidang tanpa celah atau tumpang tindih.",objective:objectives[2]}
  ],sessions})
  return {code,title,studentTitle,theme:studentTitle,guide:"Raka",scope,boundary,sourceStatus:"crosswalk-verified",onlineSessions:3,manualSessions:1,experience:exp,sources:[
    source(code,"cadas-g04-m06-raw","CADAS G04-M06 — Raw Materials","raw-materials.md"),
    source(code,"cadas-g04-m06-references","CADAS G04-M06 — References","references.md"),
    source(code,"cadas-g04-m06-theme","CADAS G04-M06 — Thematic Concept","thematic-concept.md")
  ],sourceSummary:`${code} — ${title}. Materi kerja berbasis mapping Fase B; mencakup cm/m, g/kg, luas/volume konkret. ${boundary}`}
})()

const M07: G04ChapterSeed = (() => {
  const code = "G04-M07"
  const title = "Geometri datar dan ruang awal"
  const studentTitle = "Studio Desain Numeria: Bangun Kota dari Bentuk!"
  const objectives=[
    "Mengklasifikasikan segitiga, segiempat dan segi banyak berdasarkan sifat, bukan orientasi.",
    "Menyusun dan mengurai bangun datar dengan lebih dari satu cara yang benar.",
    "Mengenali bentuk ruang yang telah dikenal dari benda sehari-hari sebagai retrieval Fase A."
  ]
  const sessions=[
    {id:"M07-C1-O1",title:"Laboratorium Bentuk",objective:objectives[0],outline:"Putar segitiga, segiempat, segi banyak dan lingkaran; klasifikasi berdasarkan sisi lurus/titik sudut.",duration:6,guided:"Bangun tertutup dengan 3 sisi lurus termasuk bentuk apa?",independent:"Klasifikasikan segiempat yang diputar.",transfer:"Jelaskan mengapa lingkaran bukan segi banyak.",hints:["Periksa apakah bangun tertutup.", "Hitung sisi lurus dan titik sudut.", "Orientasi gambar tidak mengubah sifat bangun."],feedback:"Segitiga memiliki tiga sisi lurus; lingkaran berbatas lengkung, bukan segi banyak.",evidence:"Klasifikasi dan alasan berbasis sifat."},
    {id:"M07-C1-O2",title:"Studio Rakit",objective:objectives[1],outline:"Susun rumah dari satu persegi panjang dan satu segitiga; peragakan beberapa susunan tanpa celah/tumpang tindih.",duration:5,guided:"Susun satu segitiga dan satu persegi panjang menjadi bentuk rumah.",independent:"Urai persegi panjang menjadi dua bentuk.",transfer:"Temukan dua susunan yang valid dari komponen yang sama.",hints:["Kenali potongan yang tersedia.", "Susun sisi yang bertemu agar tidak ada celah.", "Jelaskan bentuk pembentuknya dan periksa batas."],feedback:"Lebih dari satu komposisi/dekomposisi dapat benar selama komponennya tepat.",evidence:"Dua komposisi/dekomposisi valid."},
    {id:"M07-C1-O3",title:"Galeri Benda 3D",objective:objectives[2],outline:"Cocokkan kaleng, kotak sepatu, dadu dan bola dengan model bentuk ruang yang sudah dikenal; jangan ajarkan sifat formal baru.",duration:6,guided:"Benda mana yang menyerupai tabung: kaleng, bola atau dadu?",independent:"Cocokkan kotak sepatu dengan model bentuk yang telah dikenal.",transfer:"Jelaskan kemiripan keseluruhan benda dan model.",hints:["Amati bentuk keseluruhan benda.", "Bandingkan dengan model yang sudah dikenal.", "Jelaskan kemiripannya tanpa menambahkan sifat formal baru."],feedback:"Ini retrieval pengenalan bentuk ruang dari pengalaman Fase A, bukan materi formal ruang baru.",evidence:"Pengenalan visual benda dan model."}
  ]
  const scope="Ciri segitiga, segiempat dan segi banyak; komposisi/dekomposisi dalam lebih dari satu cara; pengenalan bentuk ruang yang telah dikenal."
  const boundary="Bangun ruang hanya retrieval Fase A. Jangan ajarkan sifat formal sisi/rusuk/titik sudut 3D, jaring-jaring, volume, rumus luas/keliling atau item HOLD Q07."
  const manualSessions = [
    {id:"M07-C1-MANUAL",objective:objectives[1],guided:"Klinik: klasifikasikan bentuk pada orientasi baru dan buat dua komposisi valid.",hints:["Periksa sifat bentuk, bukan posisinya.","Susun komponen tanpa celah.","Jelaskan dua susunan yang berbeda."],feedback:"Terima lebih dari satu susunan bila komponennya benar dan tidak ada celah.",evidence:"Klasifikasi dan komposisi bangun."}
  ]
  const exp=chapterExperience({code,title,theme:studentTitle,premise:"Kota Numeria membutuhkan taman, papan petunjuk dan fasad bangunan. Shape Architect membantu Timo mengenali bentuk dari sifat lalu merakit komponen.",learnerRole:"Shape Architect",guide:"Timo",visualDirection:"Studio arsitektur cerah, kartu bentuk beragam orientasi dan potongan geometri dengan batas jelas.",objectives,scope,boundary,manualSessions,lessons:[
    {title:"Bentuk Berdasarkan Sifat",content:"Segitiga memiliki tiga sisi lurus; segiempat memiliki empat sisi lurus. Segi banyak dibatasi ruas garis lurus dan bentuknya tetap sama meskipun diputar.",objective:objectives[0],explanation:"Putar gambar dan hitung sisi lurus/titik sudut; jangan klasifikasikan hanya dari orientasi.",example:"Segitiga miring tetap segitiga; lingkaran bukan segi banyak karena batasnya lengkung.",practice:"Klasifikasikan bentuk dalam orientasi berbeda dan sebutkan sifatnya."},
    {title:"Komposisi dan Dekomposisi",content:"Bangun gabungan dapat disusun atau diurai dengan beberapa cara yang sahih.",objective:objectives[1],explanation:"Pastikan komponen tepat, menutup wilayah yang dimaksud dan tidak tumpang tindih tanpa sengaja.",example:"Bentuk rumah dapat disusun dari satu persegi panjang dan satu segitiga.",practice:"Buat dua susunan berbeda dari komponen yang sama."},
    {title:"Galeri Bentuk Ruang yang Dikenal",content:"Kenali kemiripan keseluruhan benda dengan kubus, balok, tabung, kerucut dan bola yang telah dikenal sebelumnya.",objective:objectives[2],explanation:"Materi ini retrieval visual Fase A, bukan pengajaran sifat formal bangun ruang baru.",example:"Kaleng menyerupai tabung; kotak sepatu menyerupai balok.",practice:"Cocokkan benda sekitar dengan model bentuk ruang yang sudah dikenal."}
  ],assessments:[
    {prompt:"Bangun tertutup dengan tiga sisi lurus termasuk bangun apa?",answer:"Segitiga",explanation:"Segitiga memiliki tiga sisi lurus dan tiga titik sudut.",objective:objectives[0]},
    {prompt:"Sebutkan satu cara menyusun rumah dari satu persegi panjang dan satu segitiga.",answer:"Letakkan segitiga sebagai atap dan persegi panjang sebagai badan rumah.",explanation:"Komponen membentuk satu bangun gabungan tanpa celah.",objective:objectives[1]},
    {prompt:"Benda mana yang menyerupai tabung: kaleng, bola, atau dadu?",answer:"Kaleng",explanation:"Ini retrieval visual bentuk ruang yang sudah dikenal.",objective:objectives[2]}
  ],sessions})
  return {code,title,studentTitle,theme:studentTitle,guide:"Timo",scope,boundary,sourceStatus:"crosswalk-verified",onlineSessions:3,manualSessions:1,experience:exp,sources:[
    source(code,"cadas-g04-m07-raw","CADAS G04-M07 — Raw Materials","raw-materials.md"),
    source(code,"cadas-g04-m07-references","CADAS G04-M07 — References","references.md"),
    source(code,"cadas-g04-m07-theme","CADAS G04-M07 — Thematic Concept","thematic-concept.md")
  ],sourceSummary:`${code} — ${title}. Materi kerja berbasis mapping; bentuk ruang hanya retrieval Fase A. ${boundary}`}
})()

const M08: G04ChapterSeed = (() => {
  const code = "G04-M08"
  const title = "Data dan representasi"
  const studentTitle = "Detektif Data Numeria: Pecahkan Misteri dari Angka!"
  const objectives=[
    "Membaca, membandingkan dan mengurutkan data pada tabel berdasarkan judul, label dan satuan.",
    "Membaca diagram gambar dan piktogram dengan memperhatikan nilai legenda.",
    "Membaca serta menyajikan diagram batang dengan skala satu satuan dan membuat kesimpulan berbukti."
  ]
  const sessions=[
    {id:"M08-C1-O1",title:"Ruang Data",objective:objectives[0],outline:"Dataset latihan buku favorit: Cerita 8, Sains 5, Komik 7, Puisi 3; baca judul, label, urut.",duration:6,guided:"Urutkan Cerita 8, Sains 5, Komik 7, Puisi 3.",independent:"Data klub: musik 6, sains 9, seni 4, olahraga 7.",transfer:"Tuliskan kesimpulan yang dibatasi pada data latihan.",hints:["Baca judul dan satuan.", "Cocokkan kategori dengan nilainya.", "Urutkan angka lalu sebut kategori dan jumlah."],feedback:"Kesimpulan harus menyebut bukti dari tabel dan tidak digeneralisasi ke semua orang.",evidence:"Urutan dan kesimpulan berbukti."},
    {id:"M08-C1-O2",title:"Galeri Simbol",objective:objectives[1],outline:"Baca legenda satu simbol=dua objek sebelum menghitung piktogram.",duration:5,guided:"Empat simbol mewakili dua buku tiap simbol. Berapa buku?",independent:"Gunakan legenda satu simbol=3 buku pada diagram baru.",transfer:"Jelaskan mengapa legenda harus dibaca sebelum menghitung.",hints:["Cari keterangan satu simbol.", "Hitung jumlah simbol.", "Kalikan jumlah simbol dengan nilai legenda."],feedback:"Nilai piktogram berasal dari legenda; jangan selalu menganggap satu simbol sama dengan satu objek.",evidence:"Perhitungan simbol berdasar legenda."},
    {id:"M08-C1-O3",title:"Menara Batang",objective:objectives[2],outline:"Baca diagram batang skala satu, sumbu nol dan interval; nilai batang A=6 bila tinggi 6 interval.",duration:6,guided:"Batang kategori A setinggi 6 interval dengan skala satu dan nol sebagai awal. Berapa nilainya?",independent:"Bandingkan dua batang bernilai 8 dan 5.",transfer:"Nilai klaim reporter berdasar data dan jangan menyimpulkan sebab-akibat.",hints:["Periksa skala dan angka nol.", "Hitung interval, bukan garis termasuk nol.", "Nyatakan nilai dan data yang mendukung kesimpulan."],feedback:"Baca tinggi batang dari interval skala; kesimpulan tidak boleh melampaui data.",evidence:"Interpretasi dan representasi data."}
  ]
  const scope="Mengurutkan, membandingkan, menyajikan dan menginterpretasi tabel, diagram gambar, piktogram serta diagram batang skala satu satuan."
  const boundary="Tidak termasuk rata-rata/median/modus formal, peluang, diagram garis, skala pecahan kompleks atau klaim sebab-akibat yang tidak didukung data. Dataset contoh adalah data latihan."
  const manualSessions = [
    {id:"M08-C1-MANUAL",objective:objectives[2],guided:"Klinik: siswa menyajikan data latihan baru lalu menguji apakah klaim didukung data.",hints:["Baca judul dan label.","Periksa legenda atau skala.","Batasi kesimpulan pada data yang tersedia."],feedback:"Kesimpulan tidak boleh melebihi bukti data.",evidence:"Representasi dan interpretasi data."}
  ]
  const exp=chapterExperience({code,title,theme:studentTitle,premise:"Dewan Kota Numeria menerima laporan buku favorit dan pilihan kegiatan. Data Detective Sita memeriksa legenda, membaca skala dan menyampaikan kesimpulan yang didukung angka.",learnerRole:"Data Detective",guide:"Sita",visualDirection:"Ruang redaksi cerah, tabel, piktogram dan diagram batang berlabel; kategori tidak dibedakan hanya dengan warna.",objectives,scope,boundary,manualSessions,lessons:[
    {title:"Membaca dan Mengurutkan Tabel",content:"Baca judul, label kategori, satuan dan nilai; temukan terbesar/terkecil dan bandingkan.",objective:objectives[0],explanation:"Mulai dari apa yang dicatat, kategori dan satuan sebelum menarik kesimpulan.",example:"Data latihan: Cerita 8, Sains 5, Komik 7, Puisi 3. Cerita terbanyak dengan 8 respons.",practice:"Urutkan dataset klub: musik 6, sains 9, seni 4, olahraga 7."},
    {title:"Diagram Gambar dan Piktogram",content:"Setiap simbol mewakili jumlah tertentu sesuai legenda.",objective:objectives[1],explanation:"Baca legenda sebelum menghitung; simbol tidak selalu mewakili satu benda.",example:"Empat simbol dengan legenda satu simbol=dua buku mewakili delapan buku.",practice:"Hitung piktogram baru dengan legenda satu simbol=3 buku."},
    {title:"Diagram Batang dan Klaim",content:"Baca sumbu kategori, skala satu satuan, tinggi batang dan buat kesimpulan yang proporsional.",objective:objectives[2],explanation:"Baca interval, bukan jumlah garis; data menunjukkan jumlah/pola, bukan otomatis sebab.",example:"Batang 6 interval pada skala satu dari nol menunjukkan nilai 6.",practice:"Bandingkan batang bernilai 8 dan 5 lalu tulis klaim dengan bukti."}
  ],assessments:[
    {prompt:"Pada data latihan Cerita=8, Sains=5, Komik=7, Puisi=3, kategori mana terbanyak?",answer:"Cerita, 8",explanation:"Bandingkan seluruh nilai pada tabel.",objective:objectives[0]},
    {prompt:"Piktogram menunjukkan 4 simbol dengan legenda 1 simbol=2 buku. Berapa buku?",answer:"8 buku",explanation:"4×2=8.",objective:objectives[1]},
    {prompt:"Diagram batang skala satu memiliki batang setinggi 6 interval mulai dari nol. Berapa nilainya?",answer:"6 unit",explanation:"Nilai dibaca dari interval satu satuan.",objective:objectives[2]}
  ],sessions})
  return {code,title,studentTitle,theme:studentTitle,guide:"Sita",scope,boundary,sourceStatus:"crosswalk-verified",onlineSessions:3,manualSessions:1,experience:exp,sources:[
    source(code,"cadas-g04-m08-raw","CADAS G04-M08 — Raw Materials","raw-materials.md"),
    source(code,"cadas-g04-m08-references","CADAS G04-M08 — References","references.md"),
    source(code,"cadas-g04-m08-theme","CADAS G04-M08 — Thematic Concept","thematic-concept.md")
  ],sourceSummary:`${code} — ${title}. Materi kerja berbasis mapping; dataset contoh adalah data latihan. ${boundary}`}
})()

const M09: G04ChapterSeed = (() => {
  const code = "G04-M09"
  const title = "Pemecahan masalah terpadu"
  const studentTitle = "Misi Besar Numeria: Selamatkan Festival Kota!"
  const objectives=[
    "Membaca konteks dan memilah informasi relevan, tidak relevan, dan yang belum tersedia.",
    "Merencanakan representasi atau operasi untuk masalah yang menggabungkan minimal dua kompetensi G04.",
    "Memeriksa kewajaran hasil serta menjelaskan strategi dan satuan yang digunakan."
  ]
  const sessions=[
    {id:"M09-C1-O1",title:"Ruang Kendali Misi",objective:objectives[0],outline:"Model 248+175−96=327; bandingkan target 350 dan temukan kekurangan 23.",duration:6,guided:"Pilah data stok awal, masuk dan keluar.",independent:"315 masuk, 128 terjual, 47 dikembalikan; berapa perubahan bersih?",transfer:"Tentukan informasi mana yang tidak dibutuhkan pada cerita baru.",hints:["Baca pertanyaan akhir.", "Pisahkan angka yang relevan dan yang tidak.", "Tulis hubungan kuantitas sebelum menghitung."],feedback:"Tidak semua angka dalam cerita harus dipakai; pilih sesuai pertanyaan.",evidence:"Pemilahan data dan rencana."},
    {id:"M09-C1-O2",title:"Jalur Strategi",objective:objectives[1],outline:"Pita 2m dipotong 25cm: ubah ke 200cm lalu 8 potong; satukan satuan sebelum membagi.",duration:5,guided:"Ubah 3m menjadi cm lalu potong 40cm.",independent:"Hitung potong penuh dan sisa.",transfer:"Jelaskan relasi M06 konversi dan M03 pembagian.",hints:["Identifikasi satuan yang berbeda.", "Ubah ke satu satuan yang sama.", "Hitung dan periksa sisa terhadap ukuran potong."],feedback:"Samakan satuan sebelum operasi; sisa harus ditafsirkan.",evidence:"Strategi lintas domain dan satuan."},
    {id:"M09-C1-O3",title:"Presentasi Solusi",objective:objectives[2],outline:"Gabungkan pecahan dengan data dan luas ubin dengan perbandingan bilangan; tidak ada konsep baru.",duration:6,guided:"Survei 20 siswa: 1/2 memilih sepak bola, 1/4 memilih bulu tangkis.",independent:"Dua petak ditutup 12 dan 9 ubin persegi yang sama.",transfer:"Jelaskan strategi, data yang digunakan dan pemeriksaan.",hints:["Tentukan keseluruhan sebelum mengambil bagian.", "Pastikan satuan/representasi konsisten.", "Periksa dengan perbandingan atau operasi balik dan jelaskan."],feedback:"Soal terpadu menggunakan kompetensi sebelumnya; jangan memperkenalkan rumus atau prasyarat baru.",evidence:"Penalaran dan komunikasi."}
  ]
  const scope="Masalah kontekstual integratif dari bilangan, operasi, pecahan awal, pengukuran, geometri dan data; setiap soal memadukan minimal dua domain."
  const boundary="M09 bukan kompetensi baru; jangan memaksa semua domain masuk ke setiap soal, jangan menambah rumus/prasyarat, dan jangan menilai hanya kecepatan."
  const manualSessions = [
    {id:"M09-C1-MANUAL",objective:objectives[2],guided:"Klinik: kerjakan masalah dua domain pilihan siswa dan presentasikan strategi serta pemeriksaan.",hints:["Pilah informasi relevan.","Pilih representasi yang sesuai.","Periksa hasil dan jelaskan alasan."],feedback:"M09 mengintegrasikan kompetensi yang sudah dipelajari, bukan mengenalkan konsep baru.",evidence:"Penalaran, strategi dan komunikasi."}
  ]
  const exp=chapterExperience({code,title,theme:studentTitle,premise:"Festival Numeria memerlukan keputusan logistik, pembagian paket, pengukuran lokasi, rancangan area dan laporan data. Mission Planner memilih strategi dari keterampilan yang sudah dipelajari.",learnerRole:"Mission Planner",guide:"Nara dan para pemandu distrik",visualDirection:"Peta kota festival dengan pos logistik, pabrik paket, ekspedisi pengukuran, studio bentuk, dan ruang redaksi data.",objectives,scope,boundary,manualSessions,lessons:[
    {title:"Baca dan Pilah Informasi",content:"Baca konteks dan pertanyaan akhir; tandai informasi yang relevan, tidak relevan dan belum tersedia.",objective:objectives[0],explanation:"Jangan langsung menghitung semua angka; tentukan apa yang ditanyakan.",example:"248 buku Senin+175 Selasa−96 dikirim=327; target 350 berarti kekurangan 23.",practice:"Pilah data pada cerita stok baru dan jelaskan angka yang tidak diperlukan."},
    {title:"Rencanakan dan Kerjakan",content:"Pilih gambar, tabel, garis bilangan, model satuan atau operasi simbolik yang sesuai dengan minimal dua domain sebelumnya.",objective:objectives[1],explanation:"Samakan satuan sebelum menghitung dan jangan gunakan strategi khusus di luar syarat domain.",example:"Pita 2m=200cm; dipotong 25cm menghasilkan 8 potong penuh.",practice:"Selesaikan masalah baru yang menggabungkan konversi dan pembagian."},
    {title:"Periksa dan Jelaskan",content:"Periksa dengan estimasi, operasi balik, konsistensi data atau satuan; jelaskan alasan pemilihan strategi.",objective:objectives[2],explanation:"Jawaban numerik tanpa alasan belum menunjukkan strategi yang dipilih.",example:"Survei 20 siswa: 1/2=10 dan 1/4=5; selisih 5 siswa.",practice:"Selesaikan dua domain baru dan tuliskan alasan serta pemeriksaan."}
  ],assessments:[
    {prompt:"Kelas mengumpulkan 248 buku Senin dan 175 Selasa. Sebanyak 96 dikirim. Target 350 buku: apakah tercapai dan berapa kekurangannya?",answer:"327 buku; target tidak tercapai; kurang 23 buku",explanation:"248+175−96=327; 350−327=23.",objective:objectives[1]},
    {prompt:"Pita 2 meter dipotong menjadi bagian 25 cm. Berapa potong penuh?",answer:"8 potong",explanation:"2m=200cm; 200÷25=8.",objective:objectives[1]},
    {prompt:"Survei 20 siswa: 1/2 memilih sepak bola dan 1/4 bulu tangkis. Berapa siswa dan selisihnya?",answer:"10 siswa dan 5 siswa; selisih 5",explanation:"Gunakan keseluruhan 20 untuk pecahan; 10−5=5.",objective:objectives[2]}
  ],sessions})
  return {code,title,studentTitle,theme:studentTitle,guide:"Nara dan para pemandu distrik",scope,boundary,sourceStatus:"draft-from-mapping",onlineSessions:3,manualSessions:1,experience:exp,sources:[
    source(code,"cadas-g04-m09-raw","CADAS G04-M09 — Raw Materials","raw-materials.md"),
    source(code,"cadas-g04-m09-references","CADAS G04-M09 — References","references.md"),
    source(code,"cadas-g04-m09-theme","CADAS G04-M09 — Thematic Concept","thematic-concept.md")
  ],sourceSummary:`${code} — ${title}. Integrasi dari kompetensi terdahulu, bukan konsep baru. ${boundary}`}
})()

export const G04_COURSE_METADATA = {
  title: "Matematika Reguler Kelas 4 — Kota Numeria",
  grade: "Kelas 4 SD",
  phase: "Fase B",
  chapterCount: 9,
  onlineSessionCount: 36,
  manualClinicCount: 12,
  totalSessionCount: 48,
  playerCount: 9,
  sessionsPerCycle: ["O1 Explain", "O2 Guided Practice", "O3 Apply & Reason", "Manual Teacher Clinic"],
  source: {
    repository: "saintmi/cadas-video-production",
    masterPlan: `${baseUrl}/G04-MASTER-PLAN-AND-CONTROL.md`,
    architecture: `${baseUrl}/g04-shared/G04-SESSION-ARCHITECTURE.md`,
    deliveryMap: `${baseUrl}/g04-shared/G04-SESSION-STUDENT-DELIVERY-MAP.md`,
    integratedAudit: `${baseUrl}/G04-INTEGRATED-AUDIT.md`
  }
} as const

export const G04_CHAPTERS: G04ChapterSeed[] = [
  {
    code: "G04-M01", title: "Bilangan cacah sampai 10.000", studentTitle: G04_M01_TITLE,
    theme: G04_M01_LEARNING_EXPERIENCE.thematicConcept.title,
    guide: "Nara",
    scope: "Membaca/menulis, nilai tempat, komposisi/dekomposisi, membandingkan/mengurutkan, dan estimasi sampai 10.000.",
    boundary: "10.000 menggunakan lima posisi nilai tempat; estimasi pembulatan ratusan hanya aplikasi kontekstual.",
    sourceStatus: "crosswalk-verified", onlineSessions: 3, manualSessions: 1,
    experience: G04_M01_LEARNING_EXPERIENCE, sources: G04_M01_SOURCE_RECORDS, sourceSummary: G04_M01_SOURCE_SUMMARY
  },
  M02, M03, M04, M05, M06, M07, M08, M09
]

export function getG04Chapter(code: G04ChapterCode): G04ChapterSeed {
  const chapter = G04_CHAPTERS.find(item => item.code === code)
  if (!chapter) throw new Error(`Bab G04 tidak ditemukan: ${code}`)
  return chapter
}
