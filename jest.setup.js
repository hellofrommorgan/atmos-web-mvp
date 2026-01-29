import '@testing-library/jest-dom';

// Mock the Web Audio API
const mockAudioContext = {
  createOscillator: jest.fn(),
  createGain: jest.fn(),
  createBuffer: jest.fn(),
  createBufferSource: jest.fn(),
  connect: jest.fn(),
  start: jest.fn(),
  stop: jest.fn(),
  close: jest.fn(),
  resume: jest.fn(),
  suspend: jest.fn(),
  state: 'running',
  sampleRate: 44100,
  destination: {},
};

global.AudioContext = jest.fn(() => mockAudioContext);
global.webkitAudioContext = jest.fn(() => mockAudioContext);

// Mock HTMLAudioElement
global.HTMLAudioElement = class MockAudio {
  constructor(src) {
    this.src = src || '';
    this.volume = 1;
    this.currentTime = 0;
    this.duration = 240;
    this.paused = true;
    this.ended = false;
    this.readyState = 4;
    this.crossOrigin = null;
    this.preload = 'metadata';
    this.addEventListener = jest.fn();
    this.removeEventListener = jest.fn();
    this.play = jest.fn(() => Promise.resolve());
    this.pause = jest.fn();
    this.load = jest.fn();
    this.setPointerCapture = jest.fn();
    this.releasePointerCapture = jest.fn();
  }
};

// Mock fetch for API calls
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    status: 200,
    headers: new Map([['content-type', 'application/json']]),
    json: () => Promise.resolve({
      data: {
        id: 'test-track-id',
        url: 'https://example.com/test-audio.mp3',
        duration: 240,
      }
    }),
    text: () => Promise.resolve(''),
  })
);

// Mock environment variables
process.env.DEMO_MODE = 'true';
process.env.MUBERT_BASE_URL = 'https://music-api.mubert.com/api/v3';
process.env.MUBERT_CUSTOMER_ID = 'test-customer';
process.env.MUBERT_ACCESS_TOKEN = 'test-token';

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock PointerEvent
global.PointerEvent = class PointerEvent extends Event {
  constructor(type, options = {}) {
    super(type, options);
    this.pointerId = options.pointerId || 1;
    this.clientX = options.clientX || 0;
    this.clientY = options.clientY || 0;
  }
};

// Suppress console.warn for tests unless specifically testing for warnings
const originalWarn = console.warn;
console.warn = (...args) => {
  if (
    !args[0]?.includes?.('Warning:') &&
    !args[0]?.includes?.('act()')
  ) {
    originalWarn(...args);
  }
};