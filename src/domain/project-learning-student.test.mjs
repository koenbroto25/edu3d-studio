import test from "node:test"
import assert from "node:assert/strict"
import { projectLearningForStudent } from "./project-manifest.ts"

test("learner projection strips answer keys and teacher explanations at every question location", () => {
  const teacherArtifact = {
    subject: "Matematika",
    grade: "Kelas 4",
    curriculum: "Kurikulum Merdeka",
    language: "id",
    objectives: ["Memahami nilai tempat"],
    lessons: [{
      id: "lesson-1",
      title: "Nilai tempat",
      objectives: ["Mengenali posisi digit"],
      content: "Materi",
      activities: [{
        id: "activity-1",
        type: "quiz",
        title: "Kuis",
        content: "Pilih jawaban",
        questions: [{
          id: "q-1",
          type: "multiple-choice",
          prompt: "Nilai digit 4?",
          options: ["4", "40", "4000"],
          correctAnswer: "4000",
          explanation: "Digit 4 berada pada ribuan."
        }]
      }]
    }],
    assessment: [{
      id: "q-2",
      type: "short-answer",
      prompt: "Nilai digit 3?",
      correctAnswer: "3000",
      explanation: "Digit 3 berada pada ribuan."
    }]
  }

  const student = projectLearningForStudent(teacherArtifact)
  assert.equal(student.lessons[0].activities[0].questions[0].prompt, "Nilai digit 4?")
  assert.deepEqual(student.lessons[0].activities[0].questions[0].options, ["4", "40", "4000"])
  assert.deepEqual(Object.keys(student.lessons[0].activities[0].questions[0]).sort(), ["id", "options", "prompt", "type"])
  assert.deepEqual(Object.keys(student.assessment[0]).sort(), ["id", "prompt", "type"])
  assert.doesNotMatch(JSON.stringify(student), /correctAnswer|explanation|berada pada ribuan/i)
})

test("learner projection copies arrays and cannot mutate teacher source data", () => {
  const teacherArtifact = {
    subject: "IPA", grade: "Kelas 5", curriculum: "KM", language: "id", objectives: ["Objektif"],
    lessons: [{ id: "l1", title: "Materi", objectives: ["O1"], content: "Isi", activities: [{
      id: "a1", type: "practice", title: "Latihan", content: "Isi",
      questions: [{ id: "q1", type: "multiple-choice", prompt: "P?", options: ["A", "B"], correctAnswer: "A" }]
    }] }],
    assessment: []
  }
  const student = projectLearningForStudent(teacherArtifact)
  student.objectives.push("Tambahan")
  student.lessons[0].objectives.push("Tambahan")
  student.lessons[0].activities[0].questions[0].options.push("C")
  assert.deepEqual(teacherArtifact.objectives, ["Objektif"])
  assert.deepEqual(teacherArtifact.lessons[0].objectives, ["O1"])
  assert.deepEqual(teacherArtifact.lessons[0].activities[0].questions[0].options, ["A", "B"])
})
