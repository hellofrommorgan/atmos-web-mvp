'use client';

// Re-export canvas-based particle system as the default
export { CanvasParticleSystem as ParticleSystem } from './CanvasParticleSystem';
export type { } from './CanvasParticleSystem';

// Keep DOM-based version available for specific use cases
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useMotionPreferences } from './MotionProvider';

interface DOMParticleSystemProps {
  particleCount?: number;
  className?: string;
  colors?: string[];
  size?: 'sm' | 'md' | 'lg';
  speed?: 'slow' | 'normal' | 'fast';
}

/**
 * DOM-based particle system - use for small particle counts only.
 * For better performance, use the default ParticleSystem (canvas-based).
 */
export const DOMParticleSystem: React.FC<DOMParticleSystemProps> = ({
  particleCount = 20,
  className = '',
  colors = ['#8b5cf6', '#3b82f6', '#06b6d4', '#ec4899'],
  size = 'md',
  speed = 'normal'
}) => {
  const { shouldReduceMotion, tier } = useMotionPreferences();

  // Adjust particle count based on performance tier
  const effectiveParticleCount = useMemo(() => {
    if (shouldReduceMotion) return 0;
    switch (tier) {
      case 'low':
        return Math.floor(particleCount * 0.25);
      case 'medium':
        return Math.floor(particleCount * 0.5);
      case 'high':
      default:
        return particleCount;
    }
  }, [particleCount, tier, shouldReduceMotion]);

  const particles = useMemo(() => {
    if (effectiveParticleCount === 0) return [];

    const sizeVariant = {
      sm: { min: 1, max: 3 },
      md: { min: 2, max: 5 },
      lg: { min: 4, max: 8 }
    }[size];

    const speedVariant = {
      slow: { min: 8, max: 15 },
      normal: { min: 4, max: 10 },
      fast: { min: 2, max: 6 }
    }[speed];

    return Array.from({ length: effectiveParticleCount }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * (sizeVariant.max - sizeVariant.min) + sizeVariant.min,
      duration: Math.random() * (speedVariant.max - speedVariant.min) + speedVariant.min,
      delay: Math.random() * 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.4 + 0.1,
      blur: Math.random() * 2 + 1
    }));
  }, [effectiveParticleCount, colors, size, speed]);

  if (shouldReduceMotion || effectiveParticleCount === 0) {
    return null;
  }

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full will-change-transform"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            backgroundColor: particle.color,
            opacity: particle.opacity,
            filter: `blur(${particle.blur}px)`,
            boxShadow: `0 0 ${particle.size * 4}px ${particle.color}40`
          }}
          animate={{
            y: [0, -30, 0, 20, 0],
            x: [0, 15, -10, 5, 0],
            scale: [1, 1.2, 0.8, 1.1, 1],
            opacity: [particle.opacity, particle.opacity * 1.5, particle.opacity * 0.5, particle.opacity * 1.2, particle.opacity],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};
