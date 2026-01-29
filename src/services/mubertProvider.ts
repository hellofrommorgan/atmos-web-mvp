import { Provider, GenerationRequest, ProviderTrack } from '@/types';
import { ENV } from '@/config/env';

type MubertConfig = {
  baseUrl: string;
  customerId: string;
  accessToken: string;
};

const DEFAULT_DURATION = 240;

const buildTrackPayload = (request: GenerationRequest) => ({
  mode: 'track',
  duration: request.durationSec || DEFAULT_DURATION,
  bitrate: 192,
  format: 'mp3',
  intensity: request.intensity,
  text: request.prompt,
  tags: request.tags,
  bpm: request.tempoBpm,
});

const extractTrack = (payload: unknown): Record<string, unknown> | null => {
  if (!payload || typeof payload !== 'object') {
    return null;
  }
  const data = (payload as { data?: unknown }).data;
  if (Array.isArray(data)) {
    return (data[0] as Record<string, unknown>) || null;
  }
  if (data && typeof data === 'object') {
    return data as Record<string, unknown>;
  }
  return payload as Record<string, unknown>;
};

const parseUrl = (track: Record<string, unknown>) => {
  return (
    (track.url as string) ||
    (track.link as string) ||
    (track.stream_url as string) ||
    (track.audio_url as string) ||
    ''
  );
};

const parseId = (track: Record<string, unknown>) => {
  return (
    (track.id as string) ||
    (track.track_id as string) ||
    (track.uuid as string) ||
    ''
  );
};

const parseDuration = (track: Record<string, unknown>) => {
  const value = track.duration as number | string | undefined;
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
};

// Request with timeout and better error handling
const requestJson = async (
  url: string,
  init: RequestInit,
  timeoutMs = 15000
): Promise<unknown> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Mubert API error ${response.status}: ${text}`);
    }
    
    const contentType = response.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      throw new Error(`Unexpected response type: ${contentType}`);
    }
    
    return await response.json();
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

export class MubertProvider implements Provider {
  name = 'mubert';
  private config: MubertConfig;

  constructor(config?: Partial<MubertConfig>) {
    this.config = {
      baseUrl: config?.baseUrl || ENV.MUBERT_BASE_URL,
      customerId: config?.customerId || ENV.MUBERT_CUSTOMER_ID,
      accessToken: config?.accessToken || ENV.MUBERT_ACCESS_TOKEN,
    };
    
    if (!this.config.customerId || !this.config.accessToken) {
      throw new Error(
        'Missing Mubert credentials. Set MUBERT_CUSTOMER_ID and MUBERT_ACCESS_TOKEN environment variables.'
      );
    }
  }

  async generateTrack(request: GenerationRequest): Promise<ProviderTrack> {
    const url = `${this.config.baseUrl}/public/tracks`;
    const payload = buildTrackPayload(request);
    
    try {
      const response = await requestJson(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'customer-id': this.config.customerId,
          'access-token': this.config.accessToken,
        },
        body: JSON.stringify(payload),
      });

      const track = extractTrack(response) || {};
      let streamUrl = parseUrl(track);
      const trackId = parseId(track);

      // If no direct URL, try to fetch streaming link
      if (!streamUrl && trackId) {
        streamUrl = await this.fetchStreamingLink(trackId);
      }

      if (!streamUrl) {
        throw new Error('Mubert API returned no stream URL');
      }

      // Validate URL is accessible
      await this.validateAudioUrl(streamUrl);

      return {
        id: trackId || `mubert-${Date.now()}`,
        url: streamUrl,
        durationSec: parseDuration(track),
        provider: this.name,
        prompt: request.prompt,
        createdAt: new Date().toISOString(),
        meta: track,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Mubert track generation failed: ${message}`);
    }
  }

  private async fetchStreamingLink(trackId: string): Promise<string> {
    const endpoint = `${this.config.baseUrl}/public/streaming/get-link`;
    const payload = {
      id: trackId,
      format: 'mp3',
      bitrate: 192,
    };

    try {
      const response = await requestJson(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'customer-id': this.config.customerId,
          'access-token': this.config.accessToken,
        },
        body: JSON.stringify(payload),
      });
      
      const track = extractTrack(response) || {};
      return parseUrl(track);
    } catch (error) {
      // Fallback to GET request
      const url = `${endpoint}?id=${encodeURIComponent(trackId)}&format=mp3&bitrate=192`;
      const response = await requestJson(url, {
        method: 'GET',
        headers: {
          'customer-id': this.config.customerId,
          'access-token': this.config.accessToken,
        },
      });
      
      const track = extractTrack(response) || {};
      return parseUrl(track);
    }
  }

  private async validateAudioUrl(url: string): Promise<void> {
    try {
      // Just check if URL is reachable with HEAD request
      const response = await fetch(url, { 
        method: 'HEAD',
        headers: {
          'Range': 'bytes=0-1', // Request just the first byte to test
        },
      });
      
      if (!response.ok) {
        throw new Error(`Audio URL not accessible: ${response.status}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (contentType && !contentType.includes('audio/')) {
        console.warn('Warning: URL may not be audio content', { contentType });
      }
    } catch (error) {
      console.warn('Could not validate audio URL:', error);
      // Don't throw - the URL might still work for audio playback
    }
  }
}

// Factory function for easier testing and configuration
export const createMubertProvider = (config?: Partial<MubertConfig>): MubertProvider => {
  return new MubertProvider(config);
};