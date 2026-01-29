import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { AtmosParams, PlaybackStatus, EngineStatus, ProviderTrack } from '@/types';

export interface AtmosState {
  // Core parameters
  params: AtmosParams;
  
  // Playback state
  playback: PlaybackStatus;
  
  // Engine status
  engineStatus: EngineStatus;
  
  // Actions
  setParams: (params: Partial<AtmosParams>) => void;
  setPlayback: (status: PlaybackStatus) => void;
  setEngineStatus: (status: Partial<EngineStatus>) => void;
  
  // Computed getters
  getCurrentTrack: () => ProviderTrack | undefined;
  getIsPlaying: () => boolean;
  getIsReady: () => boolean;
}

const initialParams: AtmosParams = {
  energy: 0.35,
  sophistication: 0.55,
  socialDensity: 0.4,
};

const initialEngineStatus: EngineStatus = {
  queueDepth: 0,
  activeBufferMinutes: 0,
  pipelineHours: 0,
  uptimeSeconds: 0,
  isReady: false,
};

export const useAtmosStore = create<AtmosState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    params: initialParams,
    playback: 'idle',
    engineStatus: initialEngineStatus,
    
    // Actions
    setParams: (newParams) =>
      set((state) => ({
        params: { ...state.params, ...newParams },
      })),
    
    setPlayback: (status) =>
      set({ playback: status }),
    
    setEngineStatus: (newStatus) =>
      set((state) => ({
        engineStatus: { ...state.engineStatus, ...newStatus },
      })),
    
    // Computed getters
    getCurrentTrack: () => get().engineStatus.currentTrack,
    getIsPlaying: () => get().playback === 'playing',
    getIsReady: () => get().engineStatus.isReady,
  }))
);

// Selectors for optimized re-renders
export const selectParams = (state: AtmosState) => state.params;
export const selectPlayback = (state: AtmosState) => state.playback;
export const selectEngineStatus = (state: AtmosState) => state.engineStatus;

// Subscribe to parameter changes for audio engine updates
export const subscribeToParamChanges = (callback: (params: AtmosParams) => void) => {
  return useAtmosStore.subscribe(
    selectParams,
    callback,
    { fireImmediately: false }
  );
};