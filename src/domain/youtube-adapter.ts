/**
 * YouTube integration adapter contract.
 *
 * Defines the interface for YouTube OAuth connection, video upload,
 * and processing status verification. Implementations must use authorized
 * OAuth scopes and never expose tokens to the browser or exported HTML.
 *
 * Product status: PLANNED / NOT LIVE VERIFIED
 * This contract exists so the application can be built against a stable
 * interface. The actual implementation requires Google Cloud OAuth client
 * configuration, consent screen approval, and an authorized test channel.
 * Until those are provided, the integration is BLOCKED external.
 */

export type YouTubeConnectionState =
  | { status: "disconnected" }
  | { status: "connected"; channelId: string; channelTitle: string; accessTokenExpiry: number }

export interface YouTubeVideoMetadata {
  title: string
  description: string
  tags: string[]
  visibility: "private" | "unlisted" | "public"
  categoryId?: string
}

export interface YouTubeUploadRequest {
  projectId: string
  manifestRevision: string
  videoBytes: Uint8Array
  contentType: "video/mp4"
  metadata: YouTubeVideoMetadata
}

export interface YouTubeUploadResult {
  videoId: string
  videoUrl: string
  channelId: string
  visibility: "private" | "unlisted" | "public"
  uploadedAt: string
}

export type YouTubeProcessingStatus =
  | "processing"
  | "succeeded"
  | "failed"
  | "terminated"

export interface YouTubeVideoStatus {
  videoId: string
  status: YouTubeProcessingStatus
  embeddable: boolean
  availableAt: string | null
}

export interface YouTubeAdapter {
  /** Get the current OAuth connection state for a workspace. */
  getConnectionState(workspaceId: string): Promise<YouTubeConnectionState>

  /** Initiate OAuth flow. Returns the authorization URL for redirect. */
  initiateOAuth(redirectUri: string, state: string): Promise<string>

  /** Complete OAuth flow with the authorization code and state token. */
  completeOAuth(code: string, state: string): Promise<YouTubeConnectionState>

  /** Disconnect and revoke tokens for a workspace. */
  disconnect(workspaceId: string): Promise<void>

  /** Upload a video. Returns the upload result with remote video identity. */
  upload(request: YouTubeUploadRequest): Promise<YouTubeUploadResult>

  /** Check the processing status of an uploaded video. */
  getVideoStatus(videoId: string): Promise<YouTubeVideoStatus>
}

/**
 * Mock YouTube adapter for automated testing.
 * Does NOT make real API calls. Use only in automated tests.
 * The mock simulates OAuth flow, upload, and processing status transitions.
 */
export class MockYouTubeAdapter implements YouTubeAdapter {
  private connections = new Map<string, YouTubeConnectionState>()
  private videos = new Map<string, { result: YouTubeUploadResult; status: YouTubeVideoStatus }>()
  private expectedState: string | null = null

  async getConnectionState(workspaceId: string): Promise<YouTubeConnectionState> {
    return this.connections.get(workspaceId) ?? { status: "disconnected" }
  }

  async initiateOAuth(redirectUri: string, state: string): Promise<string> {
    this.expectedState = state
    const params = new URLSearchParams({
      client_id: "mock-client-id",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "https://www.googleapis.com/auth/youtube.upload",
      state,
      access_type: "offline"
    })
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  }

  async completeOAuth(code: string, state: string): Promise<YouTubeConnectionState> {
    if (this.expectedState && state !== this.expectedState) {
      throw new Error("OAuth state mismatch — possible CSRF attack.")
    }
    const connection: YouTubeConnectionState = {
      status: "connected",
      channelId: "mock-channel-id",
      channelTitle: "Mock Test Channel",
      accessTokenExpiry: Date.now() + 3600000
    }
    this.connections.set("mock-workspace", connection)
    this.expectedState = null
    return connection
  }

  async disconnect(workspaceId: string): Promise<void> {
    this.connections.delete(workspaceId)
  }

  async upload(request: YouTubeUploadRequest): Promise<YouTubeUploadResult> {
    const connection = this.connections.get("mock-workspace")
    if (!connection || connection.status !== "connected") {
      throw new Error("YouTube is not connected. Complete OAuth first.")
    }
    if (request.contentType !== "video/mp4") {
      throw new Error("Only video/mp4 is supported for YouTube upload.")
    }
    if (request.videoBytes.byteLength === 0) {
      throw new Error("Cannot upload empty video bytes.")
    }
    const videoId = "mock-video-" + Date.now()
    const result: YouTubeUploadResult = {
      videoId,
      videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      channelId: connection.channelId,
      visibility: request.metadata.visibility,
      uploadedAt: new Date().toISOString()
    }
    this.videos.set(videoId, {
      result,
      status: { videoId, status: "processing", embeddable: false, availableAt: null }
    })
    return result
  }

  async getVideoStatus(videoId: string): Promise<YouTubeVideoStatus> {
    const video = this.videos.get(videoId)
    if (!video) throw new Error(`Video ${videoId} not found.`)
    return video.status
  }

  /** Test helper: mark a video as successfully processed. */
  markProcessed(videoId: string): void {
    const video = this.videos.get(videoId)
    if (video) {
      video.status = {
        videoId,
        status: "succeeded",
        embeddable: true,
        availableAt: new Date().toISOString()
      }
    }
  }

  /** Test helper: mark a video as failed. */
  markFailed(videoId: string): void {
    const video = this.videos.get(videoId)
    if (video) {
      video.status = {
        videoId,
        status: "failed",
        embeddable: false,
        availableAt: null
      }
    }
  }
}
