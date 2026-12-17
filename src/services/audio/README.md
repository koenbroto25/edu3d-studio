# Audio service

Edu3D exposes two authenticated server-side Gemini audio paths: POST /api/ai/tts generates WAV narration and persists it as a private workspace-owned asset; POST /api/ai/voiceover accepts timed SRT cues, synthesizes narration, composes a WAV timeline, and persists the result privately.

The Admin workspace connects AI learning-material generation to the canonical Project Manifest and private storage. The first generated lesson can become a narration draft; Gemini TTS then creates a WAV asset, which the authenticated asset API reopens for browser playback. The browser never receives EDU3D_API_TOKEN or GEMINI_API_KEY. Explicitly starting Gemini generation or TTS consumes provider quota.

Academic review remains required before classroom release. Video/MP4 rendering, YouTube publishing, and complete teacher/student UAT remain separate release gates; these audio endpoints do not implement those capabilities.
