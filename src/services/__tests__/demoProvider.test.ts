import { DemoProvider, findBestDemoTrack, generateDemoPrompt } from '../demoProvider';
import { AtmosParams } from '@/types';

describe('DemoProvider', () => {
  let provider: DemoProvider;

  beforeEach(() => {
    provider = new DemoProvider();
  });

  describe('generateTrack', () => {
    it('returns a valid provider track', async () => {
      const track = await provider.generateTrack({
        prompt: 'Calm ambient music',
        intensity: 0.3,
      });

      expect(track).toMatchObject({
        id: expect.any(String),
        url: expect.any(String),
        durationSec: expect.any(Number),
        provider: 'demo',
        prompt: 'Calm ambient music',
        createdAt: expect.any(String),
        meta: expect.objectContaining({
          isDemo: true,
        }),
      });
    });

    it('simulates API delay', async () => {
      const startTime = Date.now();
      await provider.generateTrack({
        prompt: 'Test track',
      });
      const endTime = Date.now();

      // Should take at least 500ms (minimum delay)
      expect(endTime - startTime).toBeGreaterThanOrEqual(500);
    });

    it('uses intensity parameter', async () => {
      const highEnergyTrack = await provider.generateTrack({
        prompt: 'High energy track',
        intensity: 0.9,
      });

      const lowEnergyTrack = await provider.generateTrack({
        prompt: 'Low energy track',
        intensity: 0.1,
      });

      // Should select different tracks based on intensity
      expect(highEnergyTrack.id).not.toBe(lowEnergyTrack.id);
    });
  });
});

describe('findBestDemoTrack', () => {
  it('finds track matching calm, simple, individual parameters', () => {
    const params: AtmosParams = {
      energy: 0.2,
      sophistication: 0.3,
      socialDensity: 0.2,
    };

    const track = findBestDemoTrack(params);
    expect(track.energy).toBe(0.2);
    expect(track.sophistication).toBe(0.3);
    expect(track.socialDensity).toBe(0.2);
  });

  it('finds track matching vibrant, refined, social parameters', () => {
    const params: AtmosParams = {
      energy: 0.8,
      sophistication: 0.8,
      socialDensity: 0.8,
    };

    const track = findBestDemoTrack(params);
    expect(track.energy).toBe(0.8);
    expect(track.sophistication).toBe(0.8);
    expect(track.socialDensity).toBe(0.8);
  });

  it('finds closest match for intermediate values', () => {
    const params: AtmosParams = {
      energy: 0.6,
      sophistication: 0.4,
      socialDensity: 0.7,
    };

    const track = findBestDemoTrack(params);
    
    // Should return a valid track
    expect(track).toBeDefined();
    expect(track.id).toBeTruthy();
    expect(track.name).toBeTruthy();
  });
});

describe('generateDemoPrompt', () => {
  it('generates appropriate prompt for calm parameters', () => {
    const params: AtmosParams = {
      energy: 0.2,
      sophistication: 0.3,
      socialDensity: 0.2,
    };

    const prompt = generateDemoPrompt(params);
    expect(prompt).toMatch(/calm|gentle|peaceful/i);
    expect(prompt).toMatch(/simple|accessible|straightforward/i);
    expect(prompt).toMatch(/focus|individual|contemplative/i);
  });

  it('generates appropriate prompt for vibrant parameters', () => {
    const params: AtmosParams = {
      energy: 0.8,
      sophistication: 0.8,
      socialDensity: 0.8,
    };

    const prompt = generateDemoPrompt(params);
    expect(prompt).toMatch(/vibrant|energetic|upbeat/i);
    expect(prompt).toMatch(/sophisticated|complex|refined/i);
    expect(prompt).toMatch(/social|interactive|gathering/i);
  });

  it('generates different prompts for different parameters', () => {
    const params1: AtmosParams = {
      energy: 0.1,
      sophistication: 0.1,
      socialDensity: 0.1,
    };

    const params2: AtmosParams = {
      energy: 0.9,
      sophistication: 0.9,
      socialDensity: 0.9,
    };

    const prompt1 = generateDemoPrompt(params1);
    const prompt2 = generateDemoPrompt(params2);

    expect(prompt1).not.toBe(prompt2);
  });
});