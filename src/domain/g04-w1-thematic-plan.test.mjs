import test from "node:test"
import assert from "node:assert/strict"
import { G04_CHAPTERS } from "../data/g04-course.ts"

const expectedCodes = Array.from({ length: 9 }, (_, index) => `G04-M${String(index + 1).padStart(2, "0")}`)

const answerChecks = [
  ["G04-M01", "Apa yang ditunjukkan oleh 7.003", "Tujuh ribu tiga; kedua nol menjaga posisi ratusan dan puluhan."],
  ["G04-M01", "Digit mana yang menempati posisi puluhan pada 2.150", "50, karena digit 5 berada di posisi puluhan."],
  ["G04-M01", "Saat membandingkan 4.582 dan 4.528", "4.582 lebih besar; posisi pertama yang berbeda adalah puluhan, 8 > 2."],
  ["G04-M01", "Bagaimana menempatkan digit 1 pada bilangan 10.000", "Digit 1 berada pada puluh ribuan dan empat nol menjaga posisi ribuan, ratusan, puluhan, dan satuan."],
  ["G04-M01", "Berapa jarak 4.860 ke 4.900 dan ke 4.800", "Jaraknya 40 ke 4.900 dan 60 ke 4.800."],
  ["G04-M02", "Hitung 326+142", "468"],
  ["G04-M02", "Hitung 704−281", "423"],
  ["G04-M02", "Gudang memiliki 385 paket", "334 paket"],
  ["G04-M03", "Gambarkan 3 kelompok", "3×8=24"],
  ["G04-M03", "28 benda dibagi rata", "7 benda"],
  ["G04-M03", "26 benda dimasukkan", "4 kantong penuh, sisa 2 benda"],
  ["G04-M04", "Tuliskan semua faktor positif dari 18", "1, 2, 3, 6, 9, 18"],
  ["G04-M04", "Tuliskan lima kelipatan positif pertama dari 7", "7, 14, 21, 28, 35"],
  ["G04-M04", "Lengkapi 27+□=40", "13"],
  ["G04-M05", "Sebuah pita dibagi menjadi 4 bagian", "3/4"],
  ["G04-M05", "Bandingkan 5/8 dan 3/8", "5/8 lebih besar daripada 3/8"],
  ["G04-M05", "Kisi 100 kotak memiliki 25 kotak", "25/100 dan 25%"],
  ["G04-M06", "Ubah 3 meter menjadi sentimeter", "300 cm"],
  ["G04-M06", "Ubah 2 kilogram 300 gram", "2.300 g"],
  ["G04-M06", "Bidang ditutupi 12 ubin persegi", "Luas, sebanyak 12 satuan persegi"],
  ["G04-M07", "Bangun tertutup dengan tiga sisi lurus", "Segitiga"],
  ["G04-M07", "Sebutkan satu cara menyusun rumah", "Letakkan segitiga sebagai atap dan persegi panjang sebagai badan rumah."],
  ["G04-M07", "Benda mana yang menyerupai tabung", "Kaleng"],
  ["G04-M08", "Pada data latihan Cerita=8", "Cerita, 8"],
  ["G04-M08", "Piktogram menunjukkan 4 simbol", "8 buku"],
  ["G04-M08", "Diagram batang skala satu", "6 unit"],
  ["G04-M09", "Kelas mengumpulkan 248 buku", "327 buku; target tidak tercapai; kurang 23 buku"],
  ["G04-M09", "Pita 2 meter dipotong", "8 potong"],
  ["G04-M09", "Survei 20 siswa", "10 siswa dan 5 siswa; selisih 5"]
]

test("G04 thematic plan covers all nine chapters and maintains the shared Numeria story world", () => {
  assert.deepEqual(G04_CHAPTERS.map(chapter => chapter.code), expectedCodes)
  const titles = new Set()
  for (const chapter of G04_CHAPTERS) {
    const theme = chapter.experience.thematicConcept
    assert.ok(theme.title.trim(), `${chapter.code}: theme title required`)
    assert.ok(!titles.has(theme.title), `${chapter.code}: theme title must be unique`)
    titles.add(theme.title)
    assert.match(theme.premise, /Numeria/i, `${chapter.code}: premise must stay in the shared story world`)
    assert.ok(theme.learnerRole.trim(), `${chapter.code}: learner role required`)
    assert.ok(theme.guideCharacter.trim(), `${chapter.code}: guide character required`)
    assert.ok(theme.visualDirection.trim(), `${chapter.code}: visual direction required`)
    assert.ok(theme.mechanics.length >= 1, `${chapter.code}: at least one learning mechanic required`)
    for (const mechanic of theme.mechanics) {
      assert.ok(chapter.experience.learning.objectives.includes(mechanic.objective),
        `${chapter.code}: thematic mechanic must map to a learning objective`)
    }
    for (const lesson of chapter.experience.learning.lessons) {
      assert.ok(lesson.objectives.length > 0, `${chapter.code}/${lesson.id}: lesson objective required`)
      for (const objective of lesson.objectives) {
        assert.ok(chapter.experience.learning.objectives.includes(objective),
          `${chapter.code}/${lesson.id}: lesson objective must exist in chapter objectives`)
      }
      assert.ok(lesson.activities.length >= 3, `${chapter.code}/${lesson.id}: explain/example/practice sequence required`)
      assert.ok(lesson.activities.every(activity => activity.id && activity.title?.trim() && activity.content?.trim()),
        `${chapter.code}/${lesson.id}: activities must have IDs, titles and content`)
    }
    const online = chapter.experience.deliveryPlan.filter(session => session.mode === "online")
    const clinics = chapter.experience.deliveryPlan.filter(session => session.mode === "teacher-clinic")
    assert.equal(online.length, chapter.onlineSessions, `${chapter.code}: online-session count mismatch`)
    assert.equal(clinics.length, chapter.manualSessions, `${chapter.code}: clinic-session count mismatch`)
    for (const session of online) {
      assert.ok(chapter.experience.learning.objectives.includes(session.objective),
        `${chapter.code}/${session.id}: session objective must map to chapter objectives`)
      assert.ok(chapter.experience.videoPlan.some(video => video.id === session.videoId),
        `${chapter.code}/${session.id}: online session must link to a video plan`)
      assert.equal(session.hints.length, 3, `${chapter.code}/${session.id}: three hint stages required`)
    }
  }
  assert.equal(G04_CHAPTERS.reduce((n, chapter) => n + chapter.experience.learning.lessons.length, 0), 27)
  assert.equal(G04_CHAPTERS.reduce((n, chapter) => n + chapter.experience.deliveryPlan.filter(s => s.mode === "online").length, 0), 36)
  assert.equal(G04_CHAPTERS.reduce((n, chapter) => n + chapter.experience.deliveryPlan.filter(s => s.mode === "teacher-clinic").length, 0), 12)
})

test("all 29 G04 assessment answer keys match the reviewed item-level regression baseline", () => {
  const byCode = new Map(G04_CHAPTERS.map(chapter => [chapter.code, chapter]))
  assert.equal(G04_CHAPTERS.reduce((n, chapter) => n + chapter.experience.learning.assessment.length, 0), 29)
  for (const [code, promptFragment, expectedAnswer] of answerChecks) {
    const chapter = byCode.get(code)
    const item = chapter?.experience.learning.assessment.find(entry => entry.prompt.includes(promptFragment))
    assert.ok(item, `${code}: assessment prompt not found: ${promptFragment}`)
    assert.equal(item.correctAnswer, expectedAnswer, `${code}: answer-key regression for ${promptFragment}`)
    assert.ok(item.explanation.trim(), `${code}: explanation required for ${promptFragment}`)
  }
})

test("independent arithmetic backtests used by the G04 answer baseline are correct", () => {
  assert.equal(326 + 142, 468)
  assert.equal(704 - 281, 423)
  assert.equal(385 + 168 - 219, 334)
  assert.equal(3 * 8, 24)
  assert.equal(28 / 4, 7)
  assert.equal(Math.floor(26 / 6), 4)
  assert.equal(26 % 6, 2)
  assert.deepEqual([18 / 1, 18 / 2, 18 / 3, 18 / 6], [18, 9, 6, 3])
  assert.equal(27 + 13, 40)
  assert.equal(25 / 100, 0.25)
  assert.equal(3 * 100, 300)
  assert.equal(2 * 1000 + 300, 2300)
  assert.equal(248 + 175 - 96, 327)
  assert.equal(350 - 327, 23)
  assert.equal(200 / 25, 8)
  assert.equal(20 / 2 - 20 / 4, 5)
})
