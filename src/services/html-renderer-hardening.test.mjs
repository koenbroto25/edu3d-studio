import test from "node:test"
import assert from "node:assert/strict"
import { createProjectManifest } from "../domain/project-manifest.ts"
import { renderProjectHtml } from "./html-renderer.ts"

// Supplemental learner-export hardening assertions consolidated from the
// PR #22 review refinements (roadmap 13.10/13.11). The primary suites pin
// the learner-safe export contract with narrower scope; this file keeps the
// stricter invariants agreed during the 2026-12-18 learner-safe export pass:
// visible option values are not leaks, but the answer VALUE itself, every
// grading property name, and every form of a teacher explanation payload
// must stay absent from student-facing HTML.

function placeValueFixture() {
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
  return manifest
}

function matterFixture() {
  const manifest = createProjectManifest({ title: "Practice", brief: "Practice material" })
  manifest.learning = {
    subject: "Science", grade: "Grade 7", curriculum: "", language: "en",
    objectives: ["Understand matter."],
    lessons: [{
      id: "lesson-1", title: "Matter", objectives: ['Describe matter.'], content: 'Matter has properties.',
      activities: [{
        id: 'activity-1', type: 'quiz', title: 'Quick quiz', content: 'Choose the answer.',
        questions: [{
          id: 'question-1', type: 'multiple-choice', prompt: 'Which is matter?',
          options: ['Air', 'An idea'], correctAnswer: 'Air', explanation: '<img src=x onerror=alert(1)>'
        }]
      }]
    }],
    assessment: [{
      id: 'question-2', type: 'true-false', prompt: 'Matter occupies space.',
      correctAnswer: 'Benar', explanation: 'Teacher-only explanation token.'
    }]
  }
  return manifest
}

test("learner export renders visible options while the answer value never appears anywhere", () => {
  const html = renderProjectHtml(placeValueFixture())
  assert.match(html, /<span>4000<\/span>/)
  assert.match(html, /Tuliskan nilai digit 3/)
  assert.doesNotMatch(html, /3000/)
  assert.doesNotMatch(html, /correctAnswer|data-answer|data-explanation/)
  assert.doesNotMatch(html, /Digit 4 berada pada posisi ribuan/)
})

test("learner export keeps the first option binding and strips every explanation payload form", () => {
  const html = renderProjectHtml(matterFixture())
  assert.match(html, /<span>Air<\/span>/)
  assert.match(html, /name="q-0" value="Air"/)
  assert.match(html, /Which is matter\?/)
  assert.doesNotMatch(html, /img src=x/)
  assert.doesNotMatch(html, /onerror/)
  assert.doesNotMatch(html, /Teacher-only explanation token/)
  assert.doesNotMatch(html, /Kunci jawaban guru/)
  assert.match(html, /Serahkan atau diskusikan jawabanmu dengan guru/)
  assert.match(html, /Latihan selesai/)
  assert.doesNotMatch(html, /fetch\(|\/api\//)
})
