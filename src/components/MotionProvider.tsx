'use client';

import React, { createContext, useContext, useEffect, useMemo, useCallback } from 'react';
import { MotionConfig, useReducedMotion } from 'framer-motion';
import { PerformanceTier, usePerformanceStore } from '@/store/performanceStore';

interface MotionContextValue {
  shouldReduceMotion: boolean;
  tier: PerformanceTier;
  particleMultiplier: number;
  blurMultiplier: number;
}

const MotionContext = createContext<MotionContextValue>({
  shouldReduceMotion: false,
  tier: 'high',
  particleMultiplier: 1,
  blurMultiplier: 1,
});

const getBlurVars = (tier: PerformanceTier) => {
  switch (tier) {
    case 'low':
      return {
        subtle: '6px',
        normal: '10px',
        strong: '16px',
        intense: '22px',
      };
    case 'medium':
      return {
        subtle: '8px',
        normal: '14px',
        strong: '22px',
        intense: '28px',
      };
    case 'high':
    default:
      return {
        subtle: '10px',
        normal: '18px',
        strong: '26px',
        intense: '34px',
      };
  }
};

const getParticleMultiplier = (tier: PerformanceTier): number => {
  switch (tier) {
    case 'low':
      return 0.25;
    case 'medium':
      return 0.5;
    case 'high':
    default:
      return 1;
  }
};

const getBlurMultiplier = (tier: PerformanceTier): number => {
  switch (tier) {
    case 'low':
      return 0.5;
    case 'medium':
      return 0.75;
    case 'high':
    default:
      return 1;
  }
};

// Auto-detect device capabilities
const detectPerformanceTier = (): PerformanceTier => {
  if (typeof window === 'undefined') return 'high';

  // Check for reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'low';
  }

  // Check device memory (Chrome only)
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (nav.deviceMemory !== undefined) {
    if (nav.deviceMemory <= 2) return 'low';
    if (nav.deviceMemory <= 4) return 'medium';
  }

  // Check hardware concurrency (CPU cores)
  if (navigator.hardwareConcurrency !== undefined) {
    if (navigator.hardwareConcurrency <= 2) return 'low';
    if (navigator.hardwareConcurrency <= 4) return 'medium';
  }

  // Check for mobile/touch devices
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    // Mobile devices default to medium for battery life
    return 'medium';
  }

  return 'high';
};

export const MotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const tier = usePerformanceStore((state) => state.tier);
  const motionPreference = usePerformanceStore((state) => state.motion);
  const setTier = usePerformanceStore((state) => state.setTier);
  const prefersReducedMotion = useReducedMotion();

  // Auto-detect tier on first load if not set
  useEffect(() => {
    const stored = localStorage.getItem('atmos-performance-settings');
    if (!stored) {
      const detectedTier = detectPerformanceTier();
      setTier(detectedTier);
    }
  }, [setTier]);

  const shouldReduceMotion = useMemo(() => {
    if (motionPreference === 'reduced') return true;
    if (motionPreference === 'full') return false;
    if (tier === 'low') return true;
    return prefersReducedMotion ?? false;
  }, [motionPreference, prefersReducedMotion, tier]);

  const particleMultiplier = useMemo(() => {
    if (shouldReduceMotion) return 0;
    return getParticleMultiplier(tier);
  }, [tier, shouldReduceMotion]);

  const blurMultiplier = useMemo(() => getBlurMultiplier(tier), [tier]);

  useEffect(() => {
    const root = document.documentElement;
    const blurVars = getBlurVars(tier);

    root.dataset.performance = tier;
    root.dataset.motion = shouldReduceMotion ? 'reduced' : 'full';

    root.style.setProperty('--glass-blur-subtle', blurVars.subtle);
    root.style.setProperty('--glass-blur', blurVars.normal);
    root.style.setProperty('--glass-blur-strong', blurVars.strong);
    root.style.setProperty('--glass-blur-intense', blurVars.intense);
    root.style.setProperty('--particle-multiplier', String(particleMultiplier));
    root.style.setProperty('--blur-multiplier', String(blurMultiplier));
  }, [tier, shouldReduceMotion, particleMultiplier, blurMultiplier]);

  const contextValue = useMemo(
    () => ({
      shouldReduceMotion,
      tier,
      particleMultiplier,
      blurMultiplier,
    }),
    [shouldReduceMotion, tier, particleMultiplier, blurMultiplier]
  );

  return (
    <MotionConfig reducedMotion={shouldReduceMotion ? 'always' : 'never'}>
      <MotionContext.Provider value={contextValue}>{children}</MotionContext.Provider>
    </MotionConfig>
  );
};

export const useMotionPreferences = () => useContext(MotionContext);
