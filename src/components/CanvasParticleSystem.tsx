'use client';

import React, { useEffect, useRef, useMemo } from 'react';
import { useMotionPreferences } from './MotionProvider';
import { subscribeToRaf } from '@/lib/rafBatcher';

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  color: string;
  opacity: number;
  blur: number;
  speed: number;
  phase: number;
  amplitude: number;
}

interface CanvasParticleSystemProps {
  particleCount?: number;
  className?: string;
  colors?: string[];
  size?: 'sm' | 'md' | 'lg';
  speed?: 'slow' | 'normal' | 'fast';
}

// Parse hex color to RGB
const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 139, g: 92, b: 246 }; // fallback purple
};

export const CanvasParticleSystem: React.FC<CanvasParticleSystemProps> = ({
  particleCount = 20,
  className = '',
  colors = ['#8b5cf6', '#3b82f6', '#06b6d4', '#ec4899'],
  size = 'md',
  speed = 'normal',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const dimensionsRef = useRef({ width: 0, height: 0 });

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

  // Initialize particles
  useEffect(() => {
    if (effectiveParticleCount === 0) return;

    const sizeVariant = {
      sm: { min: 1, max: 3 },
      md: { min: 2, max: 5 },
      lg: { min: 4, max: 8 },
    }[size];

    const speedVariant = {
      slow: { min: 0.3, max: 0.6 },
      normal: { min: 0.5, max: 1.0 },
      fast: { min: 0.8, max: 1.5 },
    }[speed];

    particlesRef.current = Array.from({ length: effectiveParticleCount }, () => {
      const baseX = Math.random() * 100;
      const baseY = Math.random() * 100;

      return {
        x: baseX,
        y: baseY,
        baseX,
        baseY,
        size: Math.random() * (sizeVariant.max - sizeVariant.min) + sizeVariant.min,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: Math.random() * 0.4 + 0.1,
        blur: Math.random() * 2 + 1,
        speed: Math.random() * (speedVariant.max - speedVariant.min) + speedVariant.min,
        phase: Math.random() * Math.PI * 2,
        amplitude: Math.random() * 15 + 10, // pixels of movement
      };
    });
  }, [effectiveParticleCount, colors, size, speed]);

  // Handle resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      // Scale canvas for high DPI displays
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      dimensionsRef.current = { width: rect.width, height: rect.height };

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Animation loop
  useEffect(() => {
    if (shouldReduceMotion || effectiveParticleCount === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;

    const animate = (deltaMs: number) => {
      const { width, height } = dimensionsRef.current;
      if (width === 0 || height === 0) return;

      time += deltaMs * 0.001; // Convert to seconds

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Draw particles
      particlesRef.current.forEach((particle) => {
        // Calculate animated position
        const phaseOffset = particle.phase + time * particle.speed;
        const xOffset = Math.sin(phaseOffset) * particle.amplitude * 0.5;
        const yOffset = Math.sin(phaseOffset * 0.7 + 1) * particle.amplitude;
        const scaleOffset = Math.sin(phaseOffset * 1.2) * 0.3 + 1;
        const opacityOffset = Math.sin(phaseOffset * 0.8 + 2) * 0.3 + 0.7;

        const x = (particle.baseX / 100) * width + xOffset;
        const y = (particle.baseY / 100) * height + yOffset;
        const currentSize = particle.size * scaleOffset;
        const currentOpacity = particle.opacity * opacityOffset;

        // Parse color
        const rgb = hexToRgb(particle.color);

        // Draw glow
        const glowSize = currentSize * 4;
        const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, glowSize);
        glowGradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${currentOpacity * 0.4})`);
        glowGradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

        ctx.beginPath();
        ctx.arc(x, y, glowSize, 0, Math.PI * 2);
        ctx.fillStyle = glowGradient;
        ctx.fill();

        // Draw particle core
        ctx.beginPath();
        ctx.arc(x, y, currentSize, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${currentOpacity})`;
        ctx.fill();
      });
    };

    const unsubscribe = subscribeToRaf(animate);
    return unsubscribe;
  }, [shouldReduceMotion, effectiveParticleCount]);

  // Don't render canvas if motion is reduced
  if (shouldReduceMotion || effectiveParticleCount === 0) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{
        width: '100%',
        height: '100%',
      }}
    />
  );
};

// Re-export for backwards compatibility
export { CanvasParticleSystem as ParticleSystem };
