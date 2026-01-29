import { Provider, GenerationRequest, ProviderTrack, DemoTrack, AtmosParams } from '@/types';

// Demo tracks mapped to parameter ranges
const DEMO_TRACKS: DemoTrack[] = [
  {
    id: 'demo-calm-simple-low',
    name: 'Gentle Ambience',
    url: '/demo-audio/calm-simple-low.mp3',
    durationSec: 240,
    energy: 0.2,
    sophistication: 0.3,
    socialDensity: 0.2,
  },
  {
    id: 'demo-calm-simple-high',
    name: 'Social Warmth',
    url: '/demo-audio/calm-simple-high.mp3',
    durationSec: 240,
    energy: 0.2,
    sophistication: 0.3,
    socialDensity: 0.8,
  },
  {
    id: 'demo-calm-refined-low',
    name: 'Sophisticated Quiet',
    url: '/demo-audio/calm-refined-low.mp3',
    durationSec: 240,
    energy: 0.2,
    sophistication: 0.8,
    socialDensity: 0.2,
  },
  {
    id: 'demo-calm-refined-high',
    name: 'Elegant Gathering',
    url: '/demo-audio/calm-refined-high.mp3',
    durationSec: 240,
    energy: 0.2,
    sophistication: 0.8,
    socialDensity: 0.8,
  },
  {
    id: 'demo-vibrant-simple-low',
    name: 'Upbeat Focus',
    url: '/demo-audio/vibrant-simple-low.mp3',
    durationSec: 240,
    energy: 0.8,
    sophistication: 0.3,
    socialDensity: 0.2,
  },
  {
    id: 'demo-vibrant-simple-high',
    name: 'Energetic Social',
    url: '/demo-audio/vibrant-simple-high.mp3',
    durationSec: 240,
    energy: 0.8,
    sophistication: 0.3,
    socialDensity: 0.8,
  },
  {
    id: 'demo-vibrant-refined-low',
    name: 'Complex Dynamics',
    url: '/demo-audio/vibrant-refined-low.mp3',
    durationSec: 240,
    energy: 0.8,
    sophistication: 0.8,
    socialDensity: 0.2,
  },
  {
    id: 'demo-vibrant-refined-high',
    name: 'Dynamic Social',
    url: '/demo-audio/vibrant-refined-high.mp3',
    durationSec: 240,
    energy: 0.8,
    sophistication: 0.8,
    socialDensity: 0.8,
  },
];

// Calculate distance between parameters
const calculateDistance = (a: AtmosParams, b: Partial<AtmosParams>) => {
  const energyDiff = Math.abs(a.energy - (b.energy ?? 0.5));
  const sophisticationDiff = Math.abs(a.sophistication - (b.sophistication ?? 0.5));
  const socialDiff = Math.abs(a.socialDensity - (b.socialDensity ?? 0.5));
  
  return Math.sqrt(energyDiff ** 2 + sophisticationDiff ** 2 + socialDiff ** 2);
};

// Find the best matching demo track
export const findBestDemoTrack = (params: AtmosParams): DemoTrack => {
  let bestTrack = DEMO_TRACKS[0];
  let bestDistance = Infinity;
  
  for (const track of DEMO_TRACKS) {
    const distance = calculateDistance(params, {
      energy: track.energy,
      sophistication: track.sophistication,
      socialDensity: track.socialDensity,
    });
    
    if (distance < bestDistance) {
      bestDistance = distance;
      bestTrack = track;
    }
  }
  
  return bestTrack;
};

// Generate demo prompts based on parameters
export const generateDemoPrompt = (params: AtmosParams): string => {
  const energyTerms = params.energy > 0.6 ? ['vibrant', 'energetic', 'upbeat'] : ['calm', 'gentle', 'peaceful'];
  const sophisticationTerms = params.sophistication > 0.6 ? ['sophisticated', 'complex', 'refined'] : ['simple', 'accessible', 'straightforward'];
  const socialTerms = params.socialDensity > 0.6 ? ['social', 'interactive', 'gathering'] : ['focus', 'individual', 'contemplative'];
  
  const energy = energyTerms[Math.floor(Math.random() * energyTerms.length)];
  const sophistication = sophisticationTerms[Math.floor(Math.random() * sophisticationTerms.length)];
  const social = socialTerms[Math.floor(Math.random() * socialTerms.length)];
  
  return `${energy} ${sophistication} atmosphere for ${social} environment`;
};

// Convert demo track to provider track format
const demoTrackToProviderTrack = (demoTrack: DemoTrack, prompt: string): ProviderTrack => ({
  id: demoTrack.id,
  url: demoTrack.url,
  durationSec: demoTrack.durationSec,
  provider: 'demo',
  prompt,
  createdAt: new Date().toISOString(),
  meta: {
    name: demoTrack.name,
    energy: demoTrack.energy,
    sophistication: demoTrack.sophistication,
    socialDensity: demoTrack.socialDensity,
    isDemo: true,
  },
});

export class DemoProvider implements Provider {
  name = 'demo';
  
  async generateTrack(request: GenerationRequest): Promise<ProviderTrack> {
    // Simulate API delay
    const delay = 500 + Math.random() * 1500;
    await new Promise(resolve => setTimeout(resolve, delay));
    
    // Parse parameters from prompt (simplified)
    const params: AtmosParams = {
      energy: request.intensity ?? 0.5,
      sophistication: 0.5, // Default, could be enhanced with NLP
      socialDensity: 0.5, // Default, could be enhanced with NLP
    };
    
    const bestTrack = findBestDemoTrack(params);
    
    return demoTrackToProviderTrack(bestTrack, request.prompt);
  }
}

// Get all demo tracks for development/testing
export const getAllDemoTracks = (): DemoTrack[] => DEMO_TRACKS;

// Generate mock audio URLs for testing (when actual files don't exist)
export const generateMockAudioDataUrl = (durationSec: number = 10): string => {
  // Generate a simple tone as a data URL for testing
  // In production, these would be actual MP3 files
  const sampleRate = 44100;
  const samples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(samples * 2);
  const view = new Int16Array(buffer);
  
  // Generate a simple sine wave
  const frequency = 220; // A3 note
  for (let i = 0; i < samples; i++) {
    const sample = Math.sin(2 * Math.PI * frequency * i / sampleRate) * 0.1;
    view[i] = sample * 32767;
  }
  
  // This is a simplified mock - in reality you'd need proper WAV/MP3 encoding
  return 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvGIZBSuG2fLOeSMFKYHN8diJOAcc';
};