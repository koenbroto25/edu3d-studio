# Arsitektur Edu3D

## Prinsip
- Edu3D independen; tidak mengubah CADAS.
- ChatGPT menjadi antarmuka orkestrasi; backend Edu3D menyimpan status job.
- `scene-manifest.json` menjadi kontrak tunggal untuk HTML interaktif dan render video.
- Audio CADAS diimpor dan diaudit setelah ZIP diberikan; integrasi belum dianggap aktif.
- Canva untuk aset grafis/typography; Three.js untuk scene 3D runtime.

## Pipeline target
1. Curriculum & source evidence
2. Learning design and storyboard
3. Scene manifest generation
4. Three.js scene assembly
5. Audio narration adapter
6. HTML player generation
7. MP4 render from same manifest
8. QA gates: academic, visual, audio, accessibility, mobile
9. YouTube OAuth upload after approval
10. Inject verified YouTube URL into released HTML

## Backend target
- PostgreSQL: projects, jobs, scene manifests, assets, QA results, releases.
- Object storage: private source assets and generated artifacts.
- Worker queue: render, transcode, thumbnail, audit.
- API: authenticated job creation/status and asset registration.
- ChatGPT tool integration: narrow, permissioned actions; no secrets in chat or browser.

YouTube URL is only added after upload returns a real video ID and privacy state is verified. Prototype does not upload videos.