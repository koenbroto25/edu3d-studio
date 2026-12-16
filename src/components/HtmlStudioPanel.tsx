import { useEffect, useMemo, useRef, useState } from "react"
import { createProjectManifest, type LearningArtifact, type ProjectKind, type ProjectPage, type ProjectScene } from "../domain/project-manifest"
import type { LearningExperience } from "../domain/learning-experience"
import { buildSceneAssetPackage, renderProjectHtml, renderProjectSiteFiles } from "../services/html-renderer"
import { createStoredZip } from "../services/zip-export"
import { type AiPipelineReview, generateProjectDraft, generateProjectPipelineDraft, generateLearningDraft, generateLearningExperience, regenerateProjectSection, getProjectManifest, listProjectManifests, listProjectRevisions, migrateLegacyProjects, saveProjectManifest } from "../services/orchestrator"

const kinds: Array<{ value: ProjectKind; label: string }> = [
  { value: "website", label: "Website" },
  { value: "landing-page", label: "Landing page" },
  { value: "portfolio", label: "Portfolio" },
  { value: "catalog", label: "Katalog produk" },
  { value: "dashboard", label: "Dashboard" },
  { value: "report", label: "Laporan interaktif" },
  { value: "learning", label: "Materi pembelajaran" },
  { value: "interactive", label: "Pengalaman interaktif" },
  { value: "presentation", label: "Presentasi" },
  { value: "custom", label: "Lainnya" }
]


function learningToPages(artifact: LearningArtifact, existing: ProjectPage[]): ProjectPage[] {
  const usedPaths = new Set(existing.map(page => page.path.replace(/\/$/, "") || "/"))
  const usedIds = new Set(existing.map(page => page.id))
  const pages: ProjectPage[] = []
  const uniqueId = (base: string) => {
    let id = base
    let suffix = 2
    while (usedIds.has(id)) id = `${base}-${suffix++}`
    usedIds.add(id)
    return id
  }
  const uniquePath = (base: string) => {
    let path = base
    let suffix = 2
    while (usedPaths.has(path)) path = `${base}-${suffix++}`
    usedPaths.add(path)
    return path
  }
  artifact.lessons.forEach((lesson, index) => {
    const sections: ProjectPage["sections"] = [
      { id: `learning-lesson-${index + 1}-intro`, type: "hero", title: lesson.title, body: lesson.content }
    ]
    if (lesson.objectives.length) sections.push({ id: `learning-lesson-${index + 1}-objectives`, type: "list", title: "Tujuan pembelajaran", items: lesson.objectives })
    lesson.activities.forEach((activity, activityIndex) => {
      sections.push({ id: `learning-lesson-${index + 1}-activity-${activityIndex + 1}`, type: "paragraph", title: activity.title, body: activity.content })
      ;(activity.questions ?? []).forEach((question, questionIndex) => {
        sections.push({ id: `learning-lesson-${index + 1}-question-${activityIndex + 1}-${questionIndex + 1}`, type: "heading", title: question.prompt })
        if (question.options?.length) sections.push({ id: `learning-lesson-${index + 1}-options-${activityIndex + 1}-${questionIndex + 1}`, type: "list", items: question.options })
        else if (question.type === "true-false") sections.push({ id: `learning-lesson-${index + 1}-tf-${activityIndex + 1}-${questionIndex + 1}`, type: "list", items: ["Benar", "Salah"] })
        else sections.push({ id: `learning-lesson-${index + 1}-answer-${activityIndex + 1}-${questionIndex + 1}`, type: "paragraph", body: "Tuliskan jawabanmu pada lembar kerja." })
      })
    })
    pages.push({
      id: uniqueId(`learning-page-${index + 1}`),
      title: lesson.title,
      path: uniquePath(`/learning/lesson-${index + 1}`),
      sections
    })
  })
  if (artifact.assessment.length) {
    const sections: ProjectPage["sections"] = [{ id: "learning-assessment-intro", type: "hero", title: "Asesmen", body: "Kerjakan pertanyaan berikut untuk memeriksa pemahaman." }]
    artifact.assessment.forEach((question, index) => {
      sections.push({ id: `learning-assessment-question-${index + 1}`, type: "heading", title: `${index + 1}. ${question.prompt}` })
      if (question.options?.length) sections.push({ id: `learning-assessment-options-${index + 1}`, type: "list", items: question.options })
      else if (question.type === "true-false") sections.push({ id: `learning-assessment-tf-${index + 1}`, type: "list", items: ["Benar", "Salah"] })
      else sections.push({ id: `learning-assessment-answer-${index + 1}`, type: "paragraph", body: "Tuliskan jawabanmu." })
    })
    pages.push({ id: uniqueId("learning-assessment-page"), title: "Asesmen", path: uniquePath("/learning/assessment"), sections })
  }
  return pages
}

export default function HtmlStudioPanel({ initialTitle, sceneSpec, onSceneChange }: { initialTitle: string; sceneSpec: ProjectScene; onSceneChange: (scene: ProjectScene) => void }) {
  const [title, setTitle] = useState(initialTitle)
  const [brief, setBrief] = useState("")
  const [audience, setAudience] = useState("")
  const [kind, setKind] = useState<ProjectKind>("website")
  const [pages, setPages] = useState<ProjectPage[]>([])
  const [shots, setShots] = useState<Array<{ id: string; title: string; durationMs: number; sceneId?: string; narration?: string }>>([])
  const [learningArtifact, setLearningArtifact] = useState<LearningArtifact | null>(null)
  const [learningExperience, setLearningExperience] = useState<Awaited<ReturnType<typeof generateLearningExperience>> | null>(null)
  const [sourceText, setSourceText] = useState("")
  const [generatingExperience, setGeneratingExperience] = useState(false)
  const [learningSubject, setLearningSubject] = useState("")
  const [learningGrade, setLearningGrade] = useState("")
  const [learningCurriculum, setLearningCurriculum] = useState("")
  const [generatingLearning, setGeneratingLearning] = useState(false)
  const [selectedPageId, setSelectedPageId] = useState("")
  const [generating, setGenerating] = useState(false)
  const [pipelineGenerating, setPipelineGenerating] = useState(false)
  const [pipelineReview, setPipelineReview] = useState<AiPipelineReview | null>(null)
  const [error, setError] = useState("")
  const [projectId, setProjectId] = useState<string>(() => crypto.randomUUID())
  const [createdAt, setCreatedAt] = useState(() => new Date().toISOString())
  const [revision, setRevision] = useState(0)
  const [saving, setSaving] = useState(false)
  const [renderJob, setRenderJob] = useState<{ id: string; status: string; progress: number; error_code?: string | null } | null>(null)
  const [renderBusy, setRenderBusy] = useState(false)
  const [renderMessage, setRenderMessage] = useState("")
  const [exportingZip, setExportingZip] = useState(false)
  const [savedMessage, setSavedMessage] = useState("")
  const [projects, setProjects] = useState<Awaited<ReturnType<typeof listProjectManifests>>["projects"]>([])
  const [history, setHistory] = useState<Awaited<ReturnType<typeof listProjectRevisions>>>([])
  const [loadingProjects, setLoadingProjects] = useState(false)
  const [loadingProjectId, setLoadingProjectId] = useState("")
  const [migratingLegacy, setMigratingLegacy] = useState(false)
  const [migrationMessage, setMigrationMessage] = useState("")
  const [draftReady, setDraftReady] = useState(false)
  const [undoCount, setUndoCount] = useState(0)
  const [regeneratingSectionId, setRegeneratingSectionId] = useState("")
  const [sectionPrompts, setSectionPrompts] = useState<Record<string, string>>({})
  const undoStack = useRef<ProjectPage[][]>([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem("edu3d:html-studio:draft:v1")
      if (raw) {
        const draft = JSON.parse(raw) as { title?: unknown; brief?: unknown; audience?: unknown; kind?: unknown; pages?: unknown; shots?: unknown; learningArtifact?: unknown; learningExperience?: unknown; learningSubject?: unknown; learningGrade?: unknown; learningCurriculum?: unknown; projectId?: unknown; createdAt?: unknown; revision?: unknown }
        if (typeof draft.title === "string" && typeof draft.brief === "string" && Array.isArray(draft.pages)) {
          setTitle(draft.title)
          setBrief(draft.brief)
          setAudience(typeof draft.audience === "string" ? draft.audience : "")
          if (kinds.some(item => item.value === draft.kind)) setKind(draft.kind as ProjectKind)
          setPages(draft.pages as ProjectPage[])
          if (Array.isArray(draft.shots)) setShots(draft.shots as typeof shots)
          if (draft.learningArtifact && typeof draft.learningArtifact === "object") setLearningArtifact(draft.learningArtifact as LearningArtifact)
          if (draft.learningExperience && typeof draft.learningExperience === "object") setLearningExperience(draft.learningExperience as LearningExperience)
          if (typeof draft.learningSubject === "string") setLearningSubject(draft.learningSubject)
          if (typeof draft.learningGrade === "string") setLearningGrade(draft.learningGrade)
          if (typeof draft.learningCurriculum === "string") setLearningCurriculum(draft.learningCurriculum)
          setSelectedPageId((draft.pages as ProjectPage[])[0]?.id ?? "")
          if (typeof draft.projectId === "string") setProjectId(draft.projectId)
          if (typeof draft.createdAt === "string") setCreatedAt(draft.createdAt)
          if (typeof draft.revision === "number" && Number.isInteger(draft.revision)) setRevision(draft.revision)
          setSavedMessage("Draft lokal dipulihkan dari sesi sebelumnya.")
        }
      }
    } catch {
      setError("Draft lokal tidak dapat dipulihkan; draft server tetap aman.")
    } finally {
      setDraftReady(true)
    }
  }, [])

  useEffect(() => {
    if (!draftReady) return
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem("edu3d:html-studio:draft:v1", JSON.stringify({
          title, brief, audience, kind, pages, shots, learningArtifact, learningSubject, learningGrade, learningCurriculum, projectId, createdAt, revision
        }))
      } catch {
        setError("Penyimpanan draft lokal gagal. Simpan revisi proyek ke penyimpanan privat.")
      }
    }, 650)
    return () => window.clearTimeout(timer)
  }, [draftReady, title, brief, audience, kind, pages, shots, learningArtifact, learningExperience, learningSubject, learningGrade, learningCurriculum, projectId, createdAt, revision])

  async function refreshProjects() {
    setLoadingProjects(true)
    try {
      const result = await listProjectManifests()
      setProjects(result.projects)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Daftar proyek gagal dimuat.")
    } finally {
      setLoadingProjects(false)
    }
  }

  useEffect(() => {
    void refreshProjects()
  }, [])

  async function migrateLegacyJobs() {
    setMigratingLegacy(true)
    setMigrationMessage("")
    setError("")
    let cursor: string | undefined
    let migrated = 0
    let skipped = 0
    try {
      for (let batch = 0; batch < 20; batch += 1) {
        const result = await migrateLegacyProjects(cursor)
        migrated += result.migrated
        skipped += result.skipped
        if (!result.hasMore || !result.cursor) break
        cursor = result.cursor
      }
      setMigrationMessage(`Migrasi selesai: ${migrated} proyek dibuat, ${skipped} dilewati.`)
      await refreshProjects()
    } catch (migrationError) {
      setError(migrationError instanceof Error ? migrationError.message : "Migrasi job lama gagal.")
    } finally {
      setMigratingLegacy(false)
    }
  }

  async function openProject(id: string) {
    setLoadingProjectId(id)
    setError("")
    try {
      const manifest = await getProjectManifest(id)
      setProjectId(manifest.project.id)
      setCreatedAt(manifest.project.createdAt)
      setRevision(manifest.revision)
      setTitle(manifest.project.title)
      setBrief(manifest.project.brief)
      setAudience(manifest.audience.description)
      setKind(manifest.project.kind)
      setPages(manifest.content.pages)
      undoStack.current = []
      setUndoCount(0)
      setShots(manifest.storyboard.shots)
      setLearningArtifact(manifest.learning ?? null)
      setLearningExperience(manifest.learningExperience ?? null)
      setLearningSubject(manifest.learning?.subject ?? "")
      setLearningGrade(manifest.learning?.grade ?? "")
      setLearningCurriculum(manifest.learning?.curriculum ?? "")
      if (manifest.threejs.scenes[0]) onSceneChange(manifest.threejs.scenes[0])
      setSelectedPageId(manifest.content.pages[0]?.id ?? "")
      setHistory(await listProjectRevisions(id))
      setSavedMessage(`Proyek dibuka · revision ${manifest.revision}`)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Proyek gagal dibuka.")
    } finally {
      setLoadingProjectId("")
    }
  }

  function startNewProject() {
    setProjectId(crypto.randomUUID())
    setCreatedAt(new Date().toISOString())
    setRevision(0)
    setTitle("")
    setBrief("")
    setAudience("")
    setKind("website")
    setPages([])
    setShots([])
    setLearningArtifact(null)
    setLearningExperience(null)
    setLearningSubject("")
    setLearningGrade("")
    setLearningCurriculum("")
    undoStack.current = []
    setUndoCount(0)
    setSelectedPageId("")
    setHistory([])
    setSavedMessage("Draft proyek baru.")
    setError("")
  }

  const html = useMemo(() => {
    if (!title.trim() || !brief.trim()) return ""
    try {
      const manifest = createProjectManifest({ title, brief, kind, audience })
      const outputPages = [...pages, ...(learningArtifact ? learningToPages(learningArtifact, pages) : [])]
      manifest.content.pages = outputPages.length ? outputPages : [{
        id: "home",
        title,
        path: "/",
        sections: [
          { id: "intro", type: "hero", title, body: brief },
          { id: "details", type: "paragraph", title: "Tentang proyek", body: brief }
        ]
      }]
      manifest.threejs.enabled = true
      manifest.threejs.scenes = [sceneSpec]
      if (learningArtifact) manifest.learning = learningArtifact
      return renderProjectHtml(manifest)
    } catch {
      return ""
    }
  }, [title, brief, kind, audience, pages, sceneSpec, learningArtifact])

  function buildManifest() {
    const now = new Date().toISOString()
    const manifest = createProjectManifest({ title, brief, kind, audience, now })
    manifest.project.id = projectId
    manifest.project.createdAt = createdAt
    manifest.project.updatedAt = now
    manifest.revision = revision + 1
    manifest.outputs = ["html", "threejs", ...(kind === "learning" || learningArtifact ? ["learning" as const] : []), ...(shots.length ? ["video" as const] : [])]
    manifest.threejs.enabled = true
    manifest.threejs.scenes = [sceneSpec]
    manifest.storyboard.shots = shots
    if (learningArtifact) manifest.learning = learningArtifact
    if (learningExperience) manifest.learningExperience = learningExperience
    const outputPages = [...pages, ...(learningArtifact ? learningToPages(learningArtifact, pages) : [])]
    manifest.content.pages = outputPages.length ? outputPages : [{
      id: "home",
      title,
      path: "/",
      sections: [
        { id: "intro", type: "hero", title, body: brief },
        { id: "details", type: "paragraph", title: "Tentang proyek", body: brief }
      ]
    }]
    return manifest
  }


  async function generateCompleteExperience() {
    if (!brief.trim()) {
      setError("Tuliskan tujuan pembelajaran atau tempel bahan mentah pada instruksi produksi.")
      return
    }
    setGeneratingExperience(true)
    setError("")
    setSavedMessage("")
    try {
      const experience = await generateLearningExperience({ prompt: brief, sourceText, language: "id" })
      checkpointPages()
      setLearningExperience(experience)
      setLearningArtifact(experience.learning)
      setLearningSubject(experience.learning.subject)
      setLearningGrade(experience.learning.grade)
      setLearningCurriculum(experience.learning.curriculum)
      if (!title.trim()) setTitle(experience.thematicConcept.title)
      setKind("learning")
      setShots(experience.videoPlan.map(video => ({
        id: video.id, title: video.title, durationMs: video.durationMinutes * 60_000,
        narration: video.narrationOutline
      })))
      setSavedMessage(`Blueprint dibuat: ${experience.learning.lessons.length} pelajaran, ${experience.videoPlan.length} rencana video, ${experience.deliveryPlan.length} sesi. Status masih DRAFT; media belum dirender.`)
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "Produksi pengalaman belajar gagal.")
    } finally {
      setGeneratingExperience(false)
    }
  }

  async function generateLearning() {
    if (!title.trim() || !brief.trim() || !learningSubject.trim() || !learningGrade.trim()) {
      setError("Isi judul, brief, mata pelajaran, dan jenjang untuk membuat materi belajar.")
      return
    }
    setGeneratingLearning(true)
    setError("")
    try {
      const learning = await generateLearningDraft({
        title, brief, subject: learningSubject, grade: learningGrade,
        curriculum: learningCurriculum, audience, language: "id"
      })
      setLearningArtifact(learning)
      setSavedMessage(`Materi belajar dibuat: ${learning.lessons.length} pelajaran, ${learning.assessment.length} soal asesmen. Periksa sebelum menyimpan.`)
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "Generasi materi belajar gagal.")
    } finally {
      setGeneratingLearning(false)
    }
  }

  async function generateDraft() {
    if (!title.trim() || !brief.trim()) {
      setError("Isi judul dan brief sebelum meminta AI membuat draft.")
      return
    }
    setGenerating(true)
    setError("")
    setSavedMessage("")
    try {
      const generated = await generateProjectDraft({ title, brief, kind, audience, language: "id" })
      checkpointPages()
      setPages(generated.content.pages)
      setSelectedPageId(generated.content.pages[0]?.id ?? "")
      setSavedMessage(`AI membuat ${generated.content.pages.length} halaman. Periksa hasil sebelum menyimpan.`)
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "Generasi AI gagal.")
    } finally {
      setGenerating(false)
    }
  }

  async function generateStudioDraft() {
    if (!title.trim() || !brief.trim()) {
      setError("Isi judul dan brief sebelum menjalankan AI Studio.")
      return
    }
    if (kind === "learning" && (!learningSubject.trim() || !learningGrade.trim())) {
      setError("Isi mata pelajaran dan jenjang/kelas untuk proyek pembelajaran.")
      return
    }
    setPipelineGenerating(true)
    setError("")
    setPipelineReview(null)
    setSavedMessage("AI Studio menjalankan klasifikasi brief, generasi konten, scene 3D, dan pemeriksaan kualitas…")
    try {
      const pipeline = await generateProjectPipelineDraft({
        title, brief, audience, kind, language: "id",
        ...(kind === "learning" ? { subject: learningSubject, grade: learningGrade, curriculum: learningCurriculum, sourceText } : {}),
        model: "gemini-2.5-flash",
        idempotencyKey: crypto.randomUUID(),
        currentRevision: revision
      })
      setPipelineReview(pipeline.review ?? null)
      if (!pipeline.ok || !pipeline.manifest) {
        const failedStage = pipeline.stages.find(stage => !stage.ok)
        throw new Error(pipeline.manifestError?.message ?? failedStage?.error?.message ?? "AI Studio belum dapat menyelesaikan seluruh tahap.")
      }
      const generated = pipeline.manifest
      checkpointPages()
      setTitle(generated.project.title)
      setKind(generated.project.kind)
      setPages(generated.content.pages)
      setSelectedPageId(generated.content.pages[0]?.id ?? "")
      setLearningArtifact(generated.learning ?? null)
      if (generated.learning) {
        setLearningSubject(generated.learning.subject)
        setLearningGrade(generated.learning.grade)
        setLearningCurriculum(generated.learning.curriculum)
      }
      if (generated.threejs.enabled && generated.threejs.scenes[0]) onSceneChange(generated.threejs.scenes[0])
      setSavedMessage(`AI Studio selesai: ${pipeline.stages.map(stage => stage.stage).join(" → ")}. Konten, scene, dan hasil review siap diperiksa sebelum disimpan.`)
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "AI Studio gagal menyelesaikan pipeline.")
      setSavedMessage("")
    } finally {
      setPipelineGenerating(false)
    }
  }

  const selectedPage = pages.find(page => page.id === selectedPageId) ?? pages[0]

  function checkpointPages() {
    undoStack.current = [...undoStack.current.slice(-29), pages]
    setUndoCount(undoStack.current.length)
  }

  function undoPageEdit() {
    const previous = undoStack.current.pop()
    if (!previous) return
    setPages(previous)
    setUndoCount(undoStack.current.length)
    setSavedMessage("Perubahan halaman/section dibatalkan.")
  }

  function updatePage(pageId: string, patch: Partial<ProjectPage>) {
    checkpointPages()
    setPages(current => current.map(page => page.id === pageId ? { ...page, ...patch } : page))
  }

  function updateSection(pageId: string, sectionId: string, patch: Partial<ProjectPage["sections"][number]>) {
    checkpointPages()
    setPages(current => current.map(page => page.id === pageId
      ? { ...page, sections: page.sections.map(section => section.id === sectionId ? { ...section, ...patch } : section) }
      : page))
  }

  function addPage() {
    const index = pages.length + 1
    const id = crypto.randomUUID()
    const base = `page-${index}`
    let path = `/${base}`
    let suffix = 2
    while (pages.some(page => page.path === path)) path = `/${base}-${suffix++}`
    const page: ProjectPage = { id, title: `Halaman ${index}`, path, sections: [] }
    checkpointPages()
    setPages(current => [...current, page])
    setSelectedPageId(id)
  }

  function removePage(pageId: string) {
    checkpointPages()
    const remaining = pages.filter(page => page.id !== pageId)
    setPages(remaining)
    if (selectedPageId === pageId) setSelectedPageId(remaining[0]?.id ?? "")
  }

  function movePage(pageId: string, offset: -1 | 1) {
    setPages(current => {
      const index = current.findIndex(page => page.id === pageId)
      const target = index + offset
      if (index < 0 || target < 0 || target >= current.length) return current
      undoStack.current = [...undoStack.current.slice(-29), current]
      setUndoCount(undoStack.current.length)
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  function moveSection(sectionId: string, offset: -1 | 1) {
    if (!selectedPage) return
    const index = selectedPage.sections.findIndex(section => section.id === sectionId)
    const target = index + offset
    if (index < 0 || target < 0 || target >= selectedPage.sections.length) return
    const sections = [...selectedPage.sections]
    ;[sections[index], sections[target]] = [sections[target], sections[index]]
    updatePage(selectedPage.id, { sections })
  }

  function addSection() {
    if (!selectedPage) return
    const id = crypto.randomUUID()
    updatePage(selectedPage.id, { sections: [...selectedPage.sections, { id, type: "paragraph", title: "Section baru", body: "" }] })
  }

  function removeSection(sectionId: string) {
    if (!selectedPage) return
    updatePage(selectedPage.id, { sections: selectedPage.sections.filter(section => section.id !== sectionId) })
  }

  function addShot() {
    setShots(current => [...current, {
      id: crypto.randomUUID(),
      title: `Shot ${current.length + 1}`,
      durationMs: 5000,
      sceneId: sceneSpec.id,
      narration: ""
    }])
  }

  function updateShot(id: string, patch: Partial<(typeof shots)[number]>) {
    setShots(current => current.map(shot => shot.id === id ? { ...shot, ...patch } : shot))
  }

  function removeShot(id: string) {
    setShots(current => current.filter(shot => shot.id !== id))
  }

  function moveShot(id: string, offset: -1 | 1) {
    setShots(current => {
      const index = current.findIndex(shot => shot.id === id)
      const target = index + offset
      if (index < 0 || target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function regenerateSection(sectionId: string) {
    if (!selectedPage) return
    const section = selectedPage.sections.find(item => item.id === sectionId)
    if (!section) return
    setRegeneratingSectionId(sectionId)
    setError("")
    try {
      const regenerated = await regenerateProjectSection({
        projectTitle: title,
        brief,
        audience,
        pageTitle: selectedPage.title,
        section,
        instruction: sectionPrompts[sectionId] ?? ""
      })
      updateSection(selectedPage.id, sectionId, regenerated)
      setSavedMessage("Section diperbarui AI. Periksa hasil lalu simpan revisi proyek.")
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "Regenerasi section gagal.")
    } finally {
      setRegeneratingSectionId("")
    }
  }

  async function saveProject() {
    if (!title.trim() || !brief.trim()) {
      setError("Isi judul dan brief sebelum menyimpan proyek.")
      return
    }
    setSaving(true)
    setError("")
    setSavedMessage("")
    try {
      const saved = await saveProjectManifest(buildManifest(), revision || undefined)
      setRevision(saved.revision)
      setCreatedAt(saved.project.createdAt)
      setSavedMessage(`Tersimpan · revision ${saved.revision} · ${saved.project.id.slice(0, 8)}`)
      await refreshProjects()
      setHistory(await listProjectRevisions(saved.project.id))
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Project gagal disimpan.")
    } finally {
      setSaving(false)
    }
  }

  async function startVideoRender() {
    if (!shots.length || !title.trim() || !brief.trim()) {
      setError("Simpan proyek dan tambahkan storyboard sebelum memulai render.")
      return
    }
    setRenderBusy(true)
    setError("")
    setRenderMessage("")
    try {
      const saved = await saveProjectManifest(buildManifest(), revision || undefined)
      setRevision(saved.revision)
      setCreatedAt(saved.project.createdAt)
      await refreshProjects()
      setHistory(await listProjectRevisions(saved.project.id))
      const response = await fetch("/api/mp4-render", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: saved.project.id,
          idempotencyKey: crypto.randomUUID(),
          output: { width: 1280, height: 720, fps: 30 }
        })
      })
      const payload = await response.json() as { job?: { id?: string; status?: string; progress?: number }; error?: string; message?: string }
      if (!response.ok || !payload.job?.id) throw new Error(payload.message || payload.error || "Render job gagal dimasukkan ke antrean.")
      setRenderJob({ id: payload.job.id, status: payload.job.status || "queued", progress: payload.job.progress || 0 })
      setRenderMessage("Proyek tersimpan dan render masuk antrean. Worker harus aktif agar proses dapat berjalan.")
    } catch (renderError) {
      setError(renderError instanceof Error ? renderError.message : "Render video gagal dimulai.")
    } finally {
      setRenderBusy(false)
    }
  }

  async function refreshRenderJob() {
    if (!renderJob) return
    try {
      const response = await fetch("/api/mp4-render?id=" + encodeURIComponent(renderJob.id), {
        credentials: "same-origin",
        cache: "no-store"
      })
      const payload = await response.json() as { job?: { id?: string; status?: string; progress?: number; error_code?: string | null }; message?: string }
      if (!response.ok || !payload.job) throw new Error(payload.message || "Status render gagal dimuat.")
      setRenderJob({
        id: renderJob.id,
        status: payload.job.status || renderJob.status,
        progress: Number(payload.job.progress || 0),
        error_code: payload.job.error_code
      })
      setRenderMessage("")
    } catch (statusError) {
      setRenderMessage(statusError instanceof Error ? statusError.message : "Status render belum tersedia.")
    }
  }

  async function cancelVideoRender() {
    if (!renderJob) return
    setRenderBusy(true)
    try {
      const response = await fetch("/api/mp4-render?id=" + encodeURIComponent(renderJob.id), {
        method: "DELETE",
        credentials: "same-origin"
      })
      const payload = await response.json() as { job?: { status?: string; progress?: number }; message?: string }
      if (!response.ok) throw new Error(payload.message || "Pembatalan render gagal.")
      setRenderJob(current => current ? { ...current, status: payload.job?.status || current.status, progress: Number(payload.job?.progress ?? current.progress) } : current)
      setRenderMessage("Permintaan pembatalan diterima.")
      await refreshRenderJob()
    } catch (cancelError) {
      setRenderMessage(cancelError instanceof Error ? cancelError.message : "Pembatalan render gagal.")
    } finally {
      setRenderBusy(false)
    }
  }

  useEffect(() => {
    if (!renderJob || !["queued", "processing"].includes(renderJob.status)) return
    const timer = window.setInterval(() => { void refreshRenderJob() }, 4000)
    return () => window.clearInterval(timer)
  }, [renderJob?.id, renderJob?.status])

  async function downloadSiteZip() {
    if (!title.trim() || !brief.trim()) {
      setError("Isi judul dan brief terlebih dahulu.")
      return
    }
    setExportingZip(true)
    setError("")
    try {
      const files: Record<string, string | Uint8Array> = renderProjectSiteFiles(buildManifest())
      const scenePackage = await buildSceneAssetPackage(sceneSpec)
      Object.assign(files, scenePackage.files)
      const archive = createStoredZip(files)
      const url = URL.createObjectURL(new Blob([archive.buffer as ArrayBuffer], { type: "application/zip" }))
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "edu3d-site"}.zip`
      anchor.click()
      URL.revokeObjectURL(url)
      setSavedMessage(`Paket website dibuat · ${Object.keys(files).length} file · ${scenePackage.assets.length} aset GLB terverifikasi SHA-256`)
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : "Paket website gagal dibuat.")
    } finally {
      setExportingZip(false)
    }
  }

  function downloadHtml() {
    if (!html) {
      setError("Isi judul dan brief terlebih dahulu.")
      return
    }
    setError("")
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }))
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "edu3d-project"}.html`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="panel html-studio">
      <div className="panel-heading"><span>HTML STUDIO / UNIVERSAL GENERATOR</span><span className="tag">MVP</span></div>
      <h2>Buat halaman HTML pertama</h2>
      <p className="muted">Buat struktur halaman dari brief menggunakan AI, tinjau hasilnya, simpan revision proyek, lalu ekspor HTML konten mandiri atau ZIP lengkap. ZIP menyertakan runtime Three.js lokal dan aset GLB; jalankan melalui server lokal agar modul browser dapat dimuat tanpa internet. Renderer tidak mengeksekusi skrip hasil AI.</p>
      <div className="project-library">
        <div className="panel-heading"><span>PROYEK PRIVAT TERSIMPAN</span><div className="project-library-actions"><button className="text-button" onClick={refreshProjects}>{loadingProjects ? "Memuat…" : "Muat ulang"}</button><button className="text-button" onClick={migrateLegacyJobs} disabled={migratingLegacy}>{migratingLegacy ? "Migrasi…" : "Migrasi job lama"}</button></div></div>
        {migrationMessage && <p className="feedback good" role="status">{migrationMessage}</p>}
        <div className="project-library-list">
          {projects.length === 0 && <p className="muted">{loadingProjects ? "Memuat daftar proyek…" : "Belum ada proyek tersimpan."}</p>}
          {projects.slice(0, 8).map(project => (
            <div className="project-library-item" key={project.project.id}>
              <div><b>{project.project.title}</b><small>{project.project.kind} · revision {project.revision} · {new Date(project.project.updatedAt).toLocaleDateString("id-ID")}</small></div>
              <button className="secondary" onClick={() => openProject(project.project.id)} disabled={Boolean(loadingProjectId)}>{loadingProjectId === project.project.id ? "Membuka…" : "Buka"}</button>
            </div>
          ))}
        </div>
        <button className="text-button new-project" onClick={startNewProject}>+ Proyek baru</button>
      </div>
      <section className="learning-studio">
        <div className="panel-heading"><span>AI LEARNING EXPERIENCE FACTORY</span><span className="tag">SOURCE → VIDEO → INTERACTIVE</span></div>
        <p className="muted">Cukup jelaskan hasil belajar yang diinginkan atau tempel bahan mentah. AI akan menyusun materi, konsep tematik, rencana video, sesi interaktif, hint, feedback dan asesmen. Hasil pertama adalah blueprint draft untuk ditinjau, bukan klaim media final sudah tersedia.</p>
        <label className="brief-field">Instruksi produksi / bahan mentah<textarea value={brief} onChange={event => setBrief(event.target.value)} rows={6} maxLength={8000} placeholder="Contoh: Ubah materi bilangan cacah kelas 4 SD menjadi pengalaman belajar bertema petualangan. Sertakan video singkat, simulasi nilai tempat, latihan interaktif, hint bertahap, asesmen dan panduan guru. Tempel materi sumber di sini…" /></label>
        <label className="brief-field">Raw material / referensi (opsional)<textarea value={sourceText} onChange={event => setSourceText(event.target.value)} rows={8} maxLength={30000} placeholder="Tempel isi buku, catatan guru, mapping kurikulum, referensi, atau bahan mentah di sini. AI akan memisahkan sumber, asumsi, dan hal yang perlu diverifikasi." /></label>
        <button className="primary" type="button" onClick={generateCompleteExperience} disabled={generatingExperience || !brief.trim()}>{generatingExperience ? "AI sedang merancang seluruh pengalaman…" : "Buat pengalaman belajar lengkap ✦"}</button>
        {learningExperience && <div className="learning-artifact">
          <div className="panel-heading"><span>{learningExperience.thematicConcept.title}</span><span className="tag">DRAFT · HOLD</span></div>
          <p>{learningExperience.thematicConcept.premise}</p>
          <p className="muted">Peran siswa: {learningExperience.thematicConcept.learnerRole} · Pemandu: {learningExperience.thematicConcept.guideCharacter}</p>
          <h4>Analisis sumber</h4><p>{learningExperience.sourceDossier.scope}</p>
          {learningExperience.sourceDossier.assumptions.length > 0 && <p className="feedback">Asumsi: {learningExperience.sourceDossier.assumptions.join(" · ")}</p>}
          {learningExperience.sourceDossier.verificationNeeded.length > 0 && <p className="feedback">Perlu diverifikasi: {learningExperience.sourceDossier.verificationNeeded.join(" · ")}</p>}
          <h4>Konsep interaktif</h4>{learningExperience.thematicConcept.mechanics.map((item,index)=><p key={index}><b>{item.objective}</b> — {item.interaction}<br/><small>{item.feedback}</small></p>)}
          <h4>Rencana video</h4>{learningExperience.videoPlan.map(video=><p key={video.id}><b>{video.title}</b> · {video.durationMinutes} menit<br/><small>{video.narrationOutline}</small></p>)}
          <h4>Alur sesi</h4>{learningExperience.deliveryPlan.map(session=><article className="learning-lesson" key={session.id}><b>{session.id} · {session.mode}</b><p>{session.objective}</p><p>Video/guided: {session.guidedActivity}</p><p>Latihan: {session.independentPractice}</p><p>Transfer: {session.transferTask}</p><p>Hint: {session.hints.join(" → ")}</p><small>Bukti: {session.evidence}</small></article>)}
          <p className="feedback">Gate tetap PENDING: review sumber, akademik, QA media dan persetujuan guru. Video masih berupa rencana storyboard sampai aset nyata dibuat dan diuji.</p>
        </div>}
      </section>
      <div className="html-studio-form">
        <label>Nama proyek<input value={title} onChange={event => setTitle(event.target.value)} maxLength={120} /></label>
        <label>Jenis output<select value={kind} onChange={event => setKind(event.target.value as ProjectKind)}>{kinds.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className="brief-field">Target pembaca / audience<input value={audience} onChange={event => setAudience(event.target.value)} maxLength={1000} placeholder="Contoh: calon pelanggan, siswa SMP, tim internal…" /></label>
        <label className="brief-field">Brief proyek<textarea value={brief} onChange={event => setBrief(event.target.value)} rows={4} maxLength={8000} placeholder="Jelaskan tujuan, isi, dan informasi yang harus tampil…" /></label>
      </div>
      {kind === "learning" && <section className="learning-studio">
        <div className="panel-heading"><span>LEARNING CONTENT ARCHITECT</span><span className="tag">LESSON + ASSESSMENT</span></div>
        <div className="html-studio-form learning-fields">
          <label>Mata pelajaran<input value={learningSubject} maxLength={120} onChange={event => setLearningSubject(event.target.value)} placeholder="Contoh: IPA, Matematika, Bahasa Inggris" /></label>
          <label>Jenjang / kelas<input value={learningGrade} maxLength={120} onChange={event => setLearningGrade(event.target.value)} placeholder="Contoh: SMP Kelas 8" /></label>
          <label className="brief-field">Kurikulum (opsional)<input value={learningCurriculum} maxLength={120} onChange={event => setLearningCurriculum(event.target.value)} placeholder="Contoh: Kurikulum Merdeka" /></label>
        </div>
        <button className="secondary" type="button" onClick={generateLearning} disabled={generatingLearning || !learningSubject.trim() || !learningGrade.trim()}>{generatingLearning ? "AI menyusun materi…" : "Buat materi belajar dengan AI ✦"}</button>
        {learningArtifact && <div className="learning-artifact">
          <div className="panel-heading"><span>{learningArtifact.subject} · {learningArtifact.grade}</span><span className="tag">{learningArtifact.lessons.length} pelajaran</span></div>
          <p className="muted">{learningArtifact.curriculum || "Kurikulum belum ditentukan"} · {learningArtifact.objectives.length} tujuan · {learningArtifact.assessment.length} soal asesmen</p>
          <ul>{learningArtifact.objectives.map((objective, index) => <li key={index}>{objective}</li>)}</ul>
          {learningArtifact.lessons.map((lesson, index) => <article className="learning-lesson" key={lesson.id}>
            <b>{index + 1}. {lesson.title}</b><p>{lesson.content}</p>
            {lesson.activities.map(activity => <div className="learning-activity" key={activity.id}><strong>{activity.title}</strong><p>{activity.content}</p>{activity.questions?.map(question => <div className="learning-question" key={question.id}><span>{question.prompt}</span>{question.options && <ul>{question.options.map((option, optionIndex) => <li key={optionIndex}>{option}</li>)}</ul>}<small>Kunci jawaban: {question.correctAnswer}{question.explanation ? ` · ${question.explanation}` : ""}</small></div>)}</div>)}
            <small>{lesson.activities.length} aktivitas · {lesson.activities.reduce((sum, activity) => sum + (activity.questions?.length ?? 0), 0)} soal latihan</small>
          </article>)}
          {learningArtifact.assessment.length > 0 && <div className="learning-assessment"><b>Asesmen · {learningArtifact.assessment.length} soal</b>{learningArtifact.assessment.map(question => <p key={question.id}>{question.prompt}<small>Kunci: {question.correctAnswer}</small></p>)}</div>}
          <button className="text-button" type="button" onClick={() => {
            const blob = new Blob([JSON.stringify(learningArtifact, null, 2)], { type: "application/json" })
            const url = URL.createObjectURL(blob)
            const anchor = document.createElement("a")
            anchor.href = url
            anchor.download = "edu3d-learning-artifact.json"
            anchor.click()
            URL.revokeObjectURL(url)
          }}>Ekspor materi belajar JSON ↗</button>
        </div>}
      </section>}
      <div className="page-editor">
        <div className="panel-heading"><span>EDITOR HALAMAN & SECTION</span><span className="tag">{pages.length} halaman · draft lokal otomatis</span></div>
        <div className="page-editor-toolbar">
          <label>Halaman aktif
            <select value={selectedPage?.id ?? ""} onChange={event => setSelectedPageId(event.target.value)} disabled={!pages.length}>
              {pages.map(page => <option key={page.id} value={page.id}>{page.title || page.path}</option>)}
            </select>
          </label>
          <button className="secondary" type="button" onClick={addPage}>+ Tambah halaman</button>
          <button className="text-button" type="button" onClick={undoPageEdit} disabled={undoCount === 0}>Urungkan ({undoCount})</button>
          {selectedPage && <>
            <button className="text-button" type="button" onClick={() => movePage(selectedPage.id, -1)} disabled={pages.findIndex(page => page.id === selectedPage.id) <= 0}>Naikkan</button>
            <button className="text-button" type="button" onClick={() => movePage(selectedPage.id, 1)} disabled={pages.findIndex(page => page.id === selectedPage.id) >= pages.length - 1}>Turunkan</button>
            <button className="text-button danger-text" type="button" onClick={() => removePage(selectedPage.id)} disabled={pages.length <= 1}>Hapus halaman</button>
          </>}
        </div>
        {selectedPage ? <>
          <div className="html-studio-form page-fields">
            <label>Judul halaman<input value={selectedPage.title} maxLength={120} onChange={event => updatePage(selectedPage.id, { title: event.target.value })} /></label>
            <label>Path internal<input value={selectedPage.path} maxLength={160} onChange={event => updatePage(selectedPage.id, { path: event.target.value })} placeholder="/tentang" /></label>
          </div>
          <div className="section-editor-list">
            {selectedPage.sections.map((section, index) => <article className="section-editor-card" key={section.id}>
              <div className="section-editor-heading"><b>Section {index + 1}</b><div className="section-editor-actions">
                <button className="text-button" type="button" onClick={() => moveSection(section.id, -1)} disabled={index === 0}>Naik</button>
                <button className="text-button" type="button" onClick={() => moveSection(section.id, 1)} disabled={index === selectedPage.sections.length - 1}>Turun</button>
                <button className="text-button danger-text" type="button" onClick={() => removeSection(section.id)}>Hapus</button>
              </div></div>
              <div className="section-ai-tools">
                <input aria-label="Arahan regenerasi section" value={sectionPrompts[section.id] ?? ""} maxLength={1000} placeholder="Arahan AI opsional: lebih ringkas, tambah contoh…" onChange={event => setSectionPrompts(current => ({ ...current, [section.id]: event.target.value }))} />
                <button className="text-button" type="button" onClick={() => regenerateSection(section.id)} disabled={Boolean(regeneratingSectionId) || !title.trim() || !brief.trim()}>{regeneratingSectionId === section.id ? "AI menyunting…" : "Regenerasi dengan AI ✦"}</button>
              </div>
              <div className="html-studio-form section-fields">
                <label>Jenis section<select value={section.type} onChange={event => updateSection(selectedPage.id, section.id, { type: event.target.value as ProjectPage["sections"][number]["type"], ...(event.target.value === "list" && !section.items?.length ? { items: ["Item pertama"] } : {}) })}>
                  <option value="hero">Hero</option><option value="heading">Heading</option><option value="paragraph">Paragraf</option><option value="callout">Callout</option><option value="list">Daftar</option>
                </select></label>
                <label>Judul section<input value={section.title ?? ""} maxLength={180} onChange={event => updateSection(selectedPage.id, section.id, { title: event.target.value })} /></label>
                {section.type !== "list" && <label className="brief-field">Isi section<textarea rows={3} maxLength={5000} value={section.body ?? ""} onChange={event => updateSection(selectedPage.id, section.id, { body: event.target.value })} /></label>}
                {section.type === "list" && <label className="brief-field">Item daftar (satu item per baris)<textarea rows={4} maxLength={5000} value={(section.items ?? []).join("\n")} onChange={event => updateSection(selectedPage.id, section.id, { items: event.target.value.split("\n").map(item => item.trim()).filter(Boolean).slice(0, 40) })} /></label>}
              </div>
            </article>)}
          </div>
          <button className="secondary" type="button" onClick={addSection}>+ Tambah section</button>
        </> : <p className="muted">Belum ada halaman. Tambahkan halaman atau buat draft dengan AI.</p>}
      </div>
      <section className="storyboard-editor">
        <div className="panel-heading"><span>VIDEO STUDIO / STORYBOARD TIMELINE</span><span className="tag">{shots.length} shot · {(shots.reduce((sum, shot) => sum + shot.durationMs, 0) / 1000).toFixed(1)} detik</span></div>
        <p className="muted">Susun urutan shot, durasi, scene, dan narasi. Simpan proyek untuk mengirim storyboard ke antrean MP4; status render bergantung pada worker yang aktif.</p>
        <div className="storyboard-toolbar">
          <button className="secondary" type="button" onClick={addShot}>+ Tambah shot</button>
          <button className="text-button" type="button" onClick={() => {
            const blob = new Blob([JSON.stringify({ shots }, null, 2)], { type: "application/json" })
            const url = URL.createObjectURL(blob)
            const anchor = document.createElement("a")
            anchor.href = url
            anchor.download = "edu3d-storyboard.json"
            anchor.click()
            URL.revokeObjectURL(url)
          }} disabled={!shots.length}>Ekspor storyboard JSON</button>
        </div>
        <div className="storyboard-toolbar">
          <button className="primary" type="button" onClick={() => void startVideoRender()} disabled={renderBusy || saving || shots.length === 0 || !title.trim() || !brief.trim()}>
            {renderBusy ? "Memproses…" : "Simpan & antrekan MP4"}
          </button>
          {renderJob && <button className="secondary" type="button" onClick={() => void refreshRenderJob()} disabled={renderBusy}>Perbarui status</button>}
          {renderJob && ["queued", "processing"].includes(renderJob.status) && <button className="secondary" type="button" onClick={() => void cancelVideoRender()} disabled={renderBusy}>Batalkan render</button>}
        </div>
        {renderJob && <div className="job-card" role="status">
          <b>Render {renderJob.status.toUpperCase()}</b>
          <div className="progress"><i style={{ width: Math.max(0, Math.min(100, renderJob.progress)) + "%" }} /></div>
          <small>{renderJob.progress}% · Job {renderJob.id.slice(0, 8)}{renderJob.error_code ? " · " + renderJob.error_code : ""}</small>
          {renderJob.status === "succeeded" && <div className="storyboard-toolbar">
            <a className="secondary" href={"/api/mp4-render-download?id=" + encodeURIComponent(renderJob.id)}>Unduh MP4</a>
            <a className="secondary" href={"/api/mp4-render-subtitles?id=" + encodeURIComponent(renderJob.id)}>Unduh subtitle SRT</a>
          </div>}
        </div>}
        {renderMessage && <p className="muted" role="status">{renderMessage}</p>}
        {shots.length === 0 && <p className="muted">Belum ada shot. Tambahkan shot untuk menyusun video.</p>}
        <div className="storyboard-list">
          {shots.map((shot, index) => <article className="storyboard-card" key={shot.id}>
            <div className="storyboard-card-head"><b>{String(index + 1).padStart(2, "0")} / {shot.title}</b><div>
              <button className="text-button" type="button" onClick={() => moveShot(shot.id, -1)} disabled={index === 0}>Naik</button>
              <button className="text-button" type="button" onClick={() => moveShot(shot.id, 1)} disabled={index === shots.length - 1}>Turun</button>
              <button className="text-button danger-text" type="button" onClick={() => removeShot(shot.id)}>Hapus</button>
            </div></div>
            <div className="html-studio-form storyboard-fields">
              <label>Judul shot<input value={shot.title} maxLength={160} onChange={event => updateShot(shot.id, { title: event.target.value })} /></label>
              <label>Durasi (detik)<input type="number" min="1" max="3600" step="1" value={shot.durationMs / 1000} onChange={event => updateShot(shot.id, { durationMs: Math.min(3600000, Math.max(1000, Math.round(Number(event.target.value) * 1000))) })} /></label>
              <label>Scene<select value={shot.sceneId ?? ""} onChange={event => updateShot(shot.id, { sceneId: event.target.value || undefined })}>
                <option value="">Tanpa scene</option><option value={sceneSpec.id}>{sceneSpec.title}</option>
              </select></label>
              <label className="brief-field">Narasi<textarea rows={2} maxLength={4000} value={shot.narration ?? ""} onChange={event => updateShot(shot.id, { narration: event.target.value })} placeholder="Teks narasi untuk shot ini…" /></label>
            </div>
          </article>)}
        </div>
      </section>
      <div className="manifest-actions">
        <button className="primary" onClick={generateStudioDraft} disabled={pipelineGenerating || generating || !title.trim() || !brief.trim() || (kind === "learning" && (!learningSubject.trim() || !learningGrade.trim()))}>{pipelineGenerating ? "AI Studio sedang bekerja…" : "AI Studio · Konten + 3D + QA"} ✦</button>
        <button className="secondary" onClick={generateDraft} disabled={generating || pipelineGenerating || !title.trim() || !brief.trim()}>{generating ? "Menyusun draft cepat…" : "Draft HTML cepat"}</button>
        <button className="primary" onClick={saveProject} disabled={saving || !title.trim() || !brief.trim()}>{saving ? "Menyimpan…" : revision ? "Simpan revisi proyek" : "Simpan proyek privat"} ↗</button>
        <button className="secondary" onClick={downloadHtml} disabled={!html}>Ekspor HTML konten mandiri ↗</button>
        <button className="secondary" onClick={() => void downloadSiteZip()} disabled={exportingZip || !title.trim() || !brief.trim()}>{exportingZip ? "Menyiapkan ZIP…" : "Ekspor website ZIP ↗"}</button>
        {savedMessage && <span className="feedback good" role="status">{savedMessage}</span>}
        {error && <span className="auth-error" role="alert">{error}</span>}
      </div>
      {pipelineReview && <div className="learning-artifact ai-quality-review">
        <div className="panel-heading"><span>AI QUALITY REVIEW</span><span className="tag">{pipelineReview.verdict.toUpperCase()}{typeof pipelineReview.overallScore === "number" ? ` · ${pipelineReview.overallScore}/100` : ""}</span></div>
        {pipelineReview.findings.length > 0
          ? <ul>{pipelineReview.findings.map((finding, index) => <li key={index}><b>{finding.severity.toUpperCase()} · {finding.category}</b><p>{finding.message}</p></li>)}</ul>
          : <p className="muted">Tidak ada temuan otomatis. Tetap periksa akurasi, aksesibilitas, dan kesesuaian hasil sebelum dipublikasikan.</p>}
      </div>}
      {history.length > 0 && <div className="project-history"><div className="panel-heading"><span>RIWAYAT REVISION</span><span className="tag">{history.length} snapshot</span></div>{history.slice(0, 5).map(item => <div className="project-history-item" key={item.revision}><b>Revision {item.revision}</b><small>{new Date(item.project.updatedAt).toLocaleString("id-ID")} · {item.project.title}</small></div>)}</div>}
      {html && <div className="html-preview"><div className="panel-heading"><span>PREVIEW TERISOLASI</span><span className="tag">SANDBOXED</span></div><iframe title="Pratinjau HTML hasil generator" sandbox="" srcDoc={html} /></div>}
    </section>
  )
}
