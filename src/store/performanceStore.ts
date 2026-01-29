import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PerformanceTier = 'high' | 'medium' | 'low';
export type MotionPreference = 'system' | 'full' | 'reduced';

interface PerformanceState {
  tier: PerformanceTier;
  motion: MotionPreference;
  setTier: (tier: PerformanceTier) => void;
  setMotion: (motion: MotionPreference) => void;
}

export const usePerformanceStore = create<PerformanceState>()(
  persist(
    (set) => ({
      tier: 'high',
      motion: 'system',
      setTier: (tier) => set({ tier }),
      setMotion: (motion) => set({ motion }),
    }),
    {
      name: 'atmos-performance-settings',
      version: 1,
    }
  )
);
