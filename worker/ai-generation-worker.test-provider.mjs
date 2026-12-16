// Deterministic provider adapter for disposable worker lifecycle acceptance only.
import { AiOrchestrator } from "../api/_lib/ai/ai-orchestrator.ts";
import { UsageLedger } from "../api/_lib/ai/usage-accounting.ts";

function deterministicAdapter() {
  return async request => {
    let prompt = "";
    try {
      const body = JSON.parse(request.init?.body || "{}");
      prompt = (body.contents || []).flatMap(item => item.parts || []).map(part => part.text || "").join(" ")
        + " " + ((body.systemInstruction || {}).parts || []).map(part => part.text || "").join(" ");
    } catch {}

    let output;
    if (prompt.includes("Classify the user brief")) {
      output = { kind: "learning", confidence: 1, rationale: "deterministic worker acceptance" };
    } else if (prompt.includes("Create a structured learning artifact")) {
      output = {
        subject: "Science", grade: "Grade 7", curriculum: "", language: "id",
        objectives: ["Memahami materi."],
        lessons: [{ title: "Materi", content: "Materi memiliki sifat dan dapat berubah.", objectives: [], activities: [] }],
        assessment: []
      };
    } else if (prompt.includes("Design a Three.js scene")) {
      output = {
        id: "worker-test-scene", title: "Worker test scene", background: "#101827",
        camera: { fov: 60, position: [0, 5, 10] },
        nodes: [{ id: "node-1", type: "box", name: "Test box" }]
      };
    } else if (prompt.includes("Review the supplied content")) {
      output = { verdict: "pass", findings: [], overallScore: 100 };
    } else {
      return { ok: false, status: 404, finishReason: null, body: {} };
    }

    return {
      ok: true, status: 200, finishReason: "STOP",
      body: { candidates: [{ content: { parts: [{ text: JSON.stringify(output) }] } }] }
    };
  };
}

export function createDeterministicTestOrchestrator() {
  const orchestrator = new AiOrchestrator(new UsageLedger());
  const originalRunTask = orchestrator.runTask.bind(orchestrator);
  const adapter = deterministicAdapter();
  orchestrator.runTask = options => originalRunTask({ ...options, geminiAdapter: adapter });
  return orchestrator;
}
