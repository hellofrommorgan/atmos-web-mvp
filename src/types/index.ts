// Core parameter types
export type AtmosParams = {
  energy: number;
  sophistication: number;
  socialDensity: number;
};

// Playback states
export type PlaybackStatus = "idle" | "loading" | "playing" | "paused" | "error";

// Audio engine status
export type EngineStatus = {
  queueDepth: number;
  activeBufferMinutes: number;
  pipelineHours: number;
  lastError?: string;
  provider?: string;
  outputRoute?: string;
  uptimeSeconds: number;
  isReady: boolean;
  currentTrack?: ProviderTrack;
};

// Generated track from audio provider
export type ProviderTrack = {
  id: string;
  url: string;
  durationSec?: number;
  provider: string;
  prompt?: string;
  createdAt: string;
  meta?: Record<string, unknown>;
};

// Request for track generation
export type GenerationRequest = {
  prompt: string;
  durationSec?: number;
  intensity?: number;
  tempoBpm?: number;
  tags?: string[];
};

// Audio provider interface
export interface Provider {
  name: string;
  generateTrack(request: GenerationRequest): Promise<ProviderTrack>;
}

// XY Pad component value
export type XYValue = {
  energy: number;
  sophistication: number;
};

// Audio context status for Web Audio API
export type AudioContextStatus = "suspended" | "running" | "closed";

// Demo track data structure
export type DemoTrack = {
  id: string;
  name: string;
  url: string;
  durationSec: number;
  energy: number;
  sophistication: number;
  socialDensity: number;
};

// Browser compatibility flags
export type BrowserCapabilities = {
  webAudio: boolean;
  audioElement: boolean;
  mediaSession: boolean;
  serviceWorker: boolean;
};