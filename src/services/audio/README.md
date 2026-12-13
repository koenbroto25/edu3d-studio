# Audio service

The first server-side Gemini TTS adapter is available at `POST /api/ai/tts`. It is adapted from the uploaded CADAS Voice Studio source and protected by the Edu3D machine token.

See [AI Gateway documentation](../../../docs/AI_GATEWAY.md).

The browser must not receive `EDU3D_API_TOKEN` or `GEMINI_API_KEY`. Persistent audio storage, asset registration, SRT voiceover timeline composition, and UI integration remain future work.
