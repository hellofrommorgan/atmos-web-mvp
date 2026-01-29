import { AtmosParams, ProviderTrack, EngineStatus, AudioContextStatus, BrowserCapabilities } from '@/types';
import { DemoProvider } from './demoProvider';
import { createMubertProvider } from './mubertProvider';
import { isDemoMode } from '@/config/env';

type AudioEngineSnapshot = {
  isReady: boolean;
  isPlaying: boolean;
  queueDepth: number;
  activeBufferMinutes: number;
  pipelineHours: number;
  outputRoute?: string;
  provider?: string;
  lastError?: string;
  uptimeSeconds: number;
  currentTrack?: ProviderTrack;
};

type EngineListener = (snapshot: AudioEngineSnapshot) => void;

class WebAudioEngine {
  private audioElement: HTMLAudioElement | null = null;
  private nextAudioElement: HTMLAudioElement | null = null;
  private isReady = false;
  private isPlaying = false;
  private currentTrack: ProviderTrack | null = null;
  private trackQueue: ProviderTrack[] = [];
  private listeners = new Set<EngineListener>();
  private provider = isDemoMode() ? new DemoProvider() : createMubertProvider();
  private lastError: string | null = null;
  private startTime = Date.now();
  private isCrossfading = false;
  private capabilities: BrowserCapabilities | null = null;
  
  private generateTrackPromises = new Map<string, Promise<ProviderTrack>>();
  
  constructor() {
    this.detectBrowserCapabilities();
  }

  private detectBrowserCapabilities(): BrowserCapabilities {
    if (this.capabilities) return this.capabilities;
    
    // Handle SSR case
    if (typeof window === 'undefined') {
      this.capabilities = {
        webAudio: false,
        audioElement: false,
        mediaSession: false,
        serviceWorker: false,
      };
      return this.capabilities;
    }
    
    this.capabilities = {
      webAudio: !!(window.AudioContext || (window as any).webkitAudioContext),
      audioElement: !!document.createElement('audio').canPlayType,
      mediaSession: !!(navigator.mediaSession),
      serviceWorker: !!navigator.serviceWorker,
    };
    
    return this.capabilities;
  }

  async bootstrap(params: AtmosParams): Promise<void> {
    if (this.isReady) return;
    
    try {
      // Initialize audio elements
      this.audioElement = new Audio();
      this.nextAudioElement = new Audio();
      
      // Configure audio elements
      this.setupAudioElement(this.audioElement);
      this.setupAudioElement(this.nextAudioElement);
      
      // Pre-generate first track
      await this.warmStart(params);
      
      this.isReady = true;
      this.emitSnapshot();
    } catch (error) {
      this.handleError('Bootstrap failed', error);
      throw error;
    }
  }

  private setupAudioElement(audio: HTMLAudioElement): void {
    audio.preload = 'metadata';
    audio.crossOrigin = 'anonymous';
    
    // Set up event listeners
    audio.addEventListener('loadstart', () => this.emitSnapshot());
    audio.addEventListener('canplay', () => this.emitSnapshot());
    audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.emitSnapshot();
    });
    audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.emitSnapshot();
    });
    audio.addEventListener('ended', () => {
      this.handleTrackEnded();
    });
    audio.addEventListener('error', (event) => {
      this.handleError('Audio playback error', event);
    });
    
    // Progress tracking for crossfade timing
    audio.addEventListener('timeupdate', () => {
      this.handleTimeUpdate();
    });
  }

  private async warmStart(params: AtmosParams): Promise<void> {
    try {
      // Generate first track
      const track = await this.generateTrack(params);
      this.trackQueue.push(track);
      
      // Pre-generate next track
      this.generateTrack(params).then(nextTrack => {
        this.trackQueue.push(nextTrack);
        this.emitSnapshot();
      }).catch(error => {
        console.warn('Failed to pre-generate next track:', error);
      });
      
    } catch (error) {
      this.handleError('Warm start failed', error);
    }
  }

  private async generateTrack(params: AtmosParams): Promise<ProviderTrack> {
    const prompt = this.paramsToPrompt(params);
    const cacheKey = JSON.stringify({ prompt, params });
    
    // Avoid duplicate generations
    if (this.generateTrackPromises.has(cacheKey)) {
      return this.generateTrackPromises.get(cacheKey)!;
    }
    
    const promise = this.provider.generateTrack({
      prompt,
      durationSec: 240,
      intensity: params.energy,
      tempoBpm: this.paramsToBPM(params),
      tags: this.paramsToTags(params),
    });
    
    this.generateTrackPromises.set(cacheKey, promise);
    
    try {
      const track = await promise;
      return track;
    } finally {
      this.generateTrackPromises.delete(cacheKey);
    }
  }

  private paramsToPrompt(params: AtmosParams): string {
    const energy = params.energy > 0.6 ? 'vibrant and energetic' : 
                   params.energy > 0.3 ? 'moderate energy' : 'calm and gentle';
    
    const sophistication = params.sophistication > 0.6 ? 'sophisticated and complex' :
                          params.sophistication > 0.3 ? 'balanced complexity' : 'simple and accessible';
    
    const social = params.socialDensity > 0.6 ? 'social interaction and gathering' :
                   params.socialDensity > 0.3 ? 'moderate social presence' : 'focused individual work';
    
    return `Ambient background music that is ${energy}, ${sophistication}, suitable for ${social}`;
  }

  private paramsToBPM(params: AtmosParams): number {
    // Map energy (0-1) to BPM range (60-140)
    return Math.round(60 + (params.energy * 80));
  }

  private paramsToTags(params: AtmosParams): string[] {
    const tags: string[] = ['ambient', 'instrumental'];
    
    if (params.energy > 0.6) tags.push('upbeat', 'energetic');
    else if (params.energy < 0.3) tags.push('calm', 'peaceful');
    
    if (params.sophistication > 0.6) tags.push('complex', 'sophisticated');
    else if (params.sophistication < 0.3) tags.push('simple', 'minimalist');
    
    if (params.socialDensity > 0.6) tags.push('social', 'interactive');
    else if (params.socialDensity < 0.3) tags.push('focus', 'meditative');
    
    return tags;
  }

  async setParameters(params: AtmosParams): Promise<void> {
    try {
      // Generate new tracks for updated parameters
      if (this.trackQueue.length < 3) {
        this.generateTrack(params).then(track => {
          this.trackQueue.push(track);
          this.emitSnapshot();
        }).catch(error => {
          console.warn('Failed to generate track for new parameters:', error);
        });
      }
    } catch (error) {
      this.handleError('Set parameters failed', error);
    }
  }

  async play(): Promise<void> {
    if (!this.audioElement || !this.isReady) return;
    
    try {
      // Load first track if needed
      if (!this.currentTrack && this.trackQueue.length > 0) {
        await this.loadTrack(this.trackQueue.shift()!);
      }
      
      if (this.currentTrack) {
        await this.audioElement.play();
      }
    } catch (error) {
      this.handleError('Play failed', error);
    }
  }

  async pause(): Promise<void> {
    if (!this.audioElement) return;
    
    try {
      this.audioElement.pause();
    } catch (error) {
      this.handleError('Pause failed', error);
    }
  }

  async toggle(): Promise<void> {
    if (this.isPlaying) {
      await this.pause();
    } else {
      await this.play();
    }
  }

  async skipToNext(): Promise<void> {
    if (!this.audioElement || this.isCrossfading) return;
    
    await this.crossfadeToNext();
  }

  private async loadTrack(track: ProviderTrack): Promise<void> {
    if (!this.audioElement) return;
    
    try {
      this.audioElement.src = track.url;
      this.audioElement.load();
      this.currentTrack = track;
      this.emitSnapshot();
    } catch (error) {
      this.handleError('Load track failed', error);
    }
  }

  private handleTimeUpdate(): void {
    if (!this.audioElement || !this.currentTrack || this.isCrossfading) return;
    
    const remaining = this.audioElement.duration - this.audioElement.currentTime;
    
    // Start crossfade 6 seconds before end
    if (remaining > 0 && remaining <= 6) {
      this.crossfadeToNext();
    }
  }

  private async crossfadeToNext(): Promise<void> {
    if (this.isCrossfading || !this.audioElement || !this.nextAudioElement) return;
    
    this.isCrossfading = true;
    
    try {
      const nextTrack = this.trackQueue.shift();
      if (!nextTrack) {
        // No next track, loop current
        if (this.audioElement.duration) {
          this.audioElement.currentTime = 0;
          await this.audioElement.play();
        }
        return;
      }

      // Load next track into secondary audio element
      this.nextAudioElement.src = nextTrack.url;
      this.nextAudioElement.load();
      
      // Wait for next track to be ready
      await new Promise((resolve, reject) => {
        const onCanPlay = () => {
          this.nextAudioElement!.removeEventListener('canplay', onCanPlay);
          this.nextAudioElement!.removeEventListener('error', onError);
          resolve(undefined);
        };
        const onError = () => {
          this.nextAudioElement!.removeEventListener('canplay', onCanPlay);
          this.nextAudioElement!.removeEventListener('error', onError);
          reject(new Error('Failed to load next track'));
        };
        
        this.nextAudioElement!.addEventListener('canplay', onCanPlay);
        this.nextAudioElement!.addEventListener('error', onError);
      });

      // Perform crossfade
      await this.performCrossfade();
      
      // Swap audio elements
      [this.audioElement, this.nextAudioElement] = [this.nextAudioElement, this.audioElement];
      this.currentTrack = nextTrack;
      
      this.emitSnapshot();
    } catch (error) {
      this.handleError('Crossfade failed', error);
    } finally {
      this.isCrossfading = false;
    }
  }

  private async performCrossfade(): Promise<void> {
    if (!this.audioElement || !this.nextAudioElement) return;
    
    const fadeTime = 3000; // 3 second crossfade
    const steps = 30;
    const stepTime = fadeTime / steps;
    
    // Start next track
    await this.nextAudioElement.play();
    
    for (let i = 0; i <= steps; i++) {
      const progress = i / steps;
      const fadeOutVolume = 1 - progress;
      const fadeInVolume = progress;
      
      this.audioElement.volume = fadeOutVolume;
      this.nextAudioElement.volume = fadeInVolume;
      
      await new Promise(resolve => setTimeout(resolve, stepTime));
    }
    
    // Pause the faded out track
    this.audioElement.pause();
    this.audioElement.volume = 1; // Reset for next use
  }

  private handleTrackEnded(): void {
    if (!this.isCrossfading) {
      this.crossfadeToNext();
    }
  }

  private handleError(context: string, error: unknown): void {
    const message = error instanceof Error ? error.message : 'Unknown error';
    this.lastError = `${context}: ${message}`;
    console.error(this.lastError, error);
    this.emitSnapshot();
  }

  subscribe(listener: EngineListener): () => void {
    this.listeners.add(listener);
    listener(this.buildSnapshot());
    return () => this.listeners.delete(listener);
  }

  private emitSnapshot(): void {
    const snapshot = this.buildSnapshot();
    this.listeners.forEach(listener => listener(snapshot));
  }

  private buildSnapshot(): AudioEngineSnapshot {
    const uptime = Math.floor((Date.now() - this.startTime) / 1000);
    
    return {
      isReady: this.isReady,
      isPlaying: this.isPlaying,
      queueDepth: this.trackQueue.length,
      activeBufferMinutes: Math.round(this.trackQueue.length * 4), // Estimate 4 min per track
      pipelineHours: Math.round(this.trackQueue.length * 4 / 60), // Convert to hours
      outputRoute: 'Web Audio',
      provider: this.provider.name,
      lastError: this.lastError || undefined,
      uptimeSeconds: uptime,
      currentTrack: this.currentTrack || undefined,
    };
  }

  getBrowserCapabilities(): BrowserCapabilities {
    return this.detectBrowserCapabilities();
  }

  getCurrentAudioContext(): AudioContextStatus {
    if (!this.capabilities?.webAudio) return 'closed';
    
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return 'closed';
      
      // Don't create context here, just check if we can
      return 'suspended'; // Conservative default
    } catch {
      return 'closed';
    }
  }
}

// Global instance
// Conditional instantiation for SSR compatibility
let _webAudioEngine: WebAudioEngine | null = null;

export const getWebAudioEngine = (): WebAudioEngine => {
  if (typeof window === 'undefined') {
    // Return a mock instance for SSR
    return {} as WebAudioEngine;
  }
  
  if (!_webAudioEngine) {
    _webAudioEngine = new WebAudioEngine();
  }
  
  return _webAudioEngine;
};

export const webAudioEngine = getWebAudioEngine();