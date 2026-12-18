import test from "node:test"
import assert from "node:assert/strict"
import { createProjectManifest } from "../domain/project-manifest.ts"
import { renderProjectHtml } from "./html-renderer.ts"

test("student HTML practice exports never contain teacher answer keys or explanations", () => {
  const manifest = createProjectManifest({ title: "Latihan", brief: "Materi latihan", kind: "learning" })
  manifest.learning = {
    subject: "Matematika",
    grade: "Kelas 4",
    curriculum: "Kurikulum Merdeka",
    language: "id",
    objectives: ["Memahami nilai tempat"],
    lessons: [{
      id: "lesson-1",
      title: "Nilai tempat",
      content: "Pelajari nilai tempat.",
      objectives: ["Mengenali posisi digit"],
      activities: [{
        id: "activity-1",
        type: "quiz",
        title: "Cek pemahaman",
        content: "Pilih jawaban yang tepat.",
        questions: [{
          id: "question-1",
          type: "multiple-choice",
          prompt: "Berapakah nilai digit 4 pada 4.321?",
          options: ["4", "40", "4000"],
          correctAnswer: "4000",
          explanation: "Digit 4 berada pada posisi ribuan."
        }]
      }]
    }],
    assessment: [{
      id: "assessment-1",
      type: "short-answer",
      prompt: "Tuliskan nilai digit 3 pada 3.210.",
      correctAnswer: "3000",
      explanation: "Digit 3 berada pada posisi ribuan."
    }]
  }

  const html = renderProjectHtml(manifest)
  assert.match(html, /Berapakah nilai digit 4/)
  assert.match(html, /Tuliskan nilai digit 3/)
  assert.doesNotMatch(html, /data-answer/)
  assert.doesNotMatch(html, /data-explanation/)
  // "4000" is a student-visible multiple-choice option (roadmap 13.10: a valid
  // learner option value is not a leaked answer key); it must stay rendered
  // while the teacher answer markers stay absent.
  assert.match(html, /<span>4000<\/span>/)
  assert.doesNotMatch(html, /3000/)
  assert.doesNotMatch(html, /Digit 4 berada pada posisi ribuan/)
  assert.match(html, /Kunci jawaban dan pembahasan guru tidak disertakan/)
})
