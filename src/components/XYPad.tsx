'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XYValue } from '@/types';
import { useMotionPreferences } from './MotionProvider';
import { scheduleRafWrite } from '@/lib/rafBatcher';

interface XYPadProps {
  value: XYValue;
  onChange: (value: XYValue) => void;
  disabled?: boolean;
}

const HANDLE_SIZE = 32;
const GLOW_SIZE = 120;

export const XYPad: React.FC<XYPadProps> = ({ value, onChange, disabled = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number; timestamp: number }>>([]);

  const { shouldReduceMotion, tier } = useMotionPreferences();

  // Update container size on resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Convert parameter values to pixel positions
  const getPosition = useCallback(() => {
    if (!containerSize.width || !containerSize.height) {
      return { x: 0, y: 0 };
    }

    const maxX = containerSize.width - HANDLE_SIZE;
    const maxY = containerSize.height - HANDLE_SIZE;

    return {
      x: Math.max(0, Math.min(maxX, value.energy * maxX)),
      y: Math.max(0, Math.min(maxY, (1 - value.sophistication) * maxY)),
    };
  }, [value, containerSize]);

  // Convert pixel position to parameter values
  const pixelsToValue = useCallback((x: number, y: number): XYValue => {
    if (!containerSize.width || !containerSize.height) {
      return { energy: 0, sophistication: 0 };
    }

    const maxX = containerSize.width - HANDLE_SIZE;
    const maxY = containerSize.height - HANDLE_SIZE;

    const energy = Math.max(0, Math.min(1, x / maxX));
    const sophistication = Math.max(0, Math.min(1, 1 - (y / maxY)));

    return { energy, sophistication };
  }, [containerSize]);

  // Update handle position using transform3d (GPU-accelerated)
  useEffect(() => {
    const position = getPosition();

    scheduleRafWrite(() => {
      if (handleRef.current) {
        handleRef.current.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
      }
      if (glowRef.current) {
        const glowX = position.x - GLOW_SIZE / 2 + HANDLE_SIZE / 2;
        const glowY = position.y - GLOW_SIZE / 2 + HANDLE_SIZE / 2;
        glowRef.current.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
      }
    });
  }, [getPosition]);

  // Create ripple effect
  const createRipple = useCallback((x: number, y: number) => {
    if (shouldReduceMotion) return;

    const id = Date.now();
    setRipples(prev => [...prev, { id, x, y, timestamp: id }]);

    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== id));
    }, 1000);
  }, [shouldReduceMotion]);

  const handlePointerDown = useCallback((event: React.PointerEvent) => {
    if (disabled) return;

    event.preventDefault();
    setIsDragging(true);

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left - HANDLE_SIZE / 2;
    const y = event.clientY - rect.top - HANDLE_SIZE / 2;

    createRipple(event.clientX - rect.left, event.clientY - rect.top);

    const newValue = pixelsToValue(x, y);
    onChange(newValue);

    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  }, [disabled, onChange, pixelsToValue, createRipple]);

  const handlePointerMove = useCallback((event: React.PointerEvent) => {
    if (!isDragging || disabled) return;

    event.preventDefault();

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left - HANDLE_SIZE / 2;
    const y = event.clientY - rect.top - HANDLE_SIZE / 2;

    const newValue = pixelsToValue(x, y);
    onChange(newValue);
  }, [isDragging, disabled, onChange, pixelsToValue]);

  const handlePointerUp = useCallback((event: React.PointerEvent) => {
    if (!isDragging) return;

    setIsDragging(false);
    (event.target as HTMLElement).releasePointerCapture(event.pointerId);
  }, [isDragging]);

  const handleMouseEnter = useCallback(() => setIsHovering(true), []);
  const handleMouseLeave = useCallback(() => setIsHovering(false), []);

  const position = getPosition();

  // Particle count based on performance tier
  const particleCount = tier === 'high' ? 8 : tier === 'medium' ? 4 : 0;

  return (
    <div className="w-full">
      {/* Label Row */}
      <motion.div
        className="flex justify-between items-center mb-6"
        initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.8, ease: "easeOut" }}
      >
        <motion.span
          className="text-sm font-bold tracking-[0.2em] uppercase bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          Calm
        </motion.span>
        <motion.div
          className="flex-1 h-px mx-6 bg-gradient-to-r from-blue-400/20 via-purple-400/40 to-pink-400/20"
          initial={shouldReduceMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 1.2, delay: 0.2 }}
        />
        <motion.span
          className="text-sm font-bold tracking-[0.2em] uppercase bg-gradient-to-r from-pink-400 to-orange-400 bg-clip-text text-transparent"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          Vibrant
        </motion.span>
      </motion.div>

      {/* XY Pad Container */}
      <motion.div
        ref={containerRef}
        className="relative h-80 rounded-[2rem] border border-white/10 overflow-hidden touch-none"
        style={{
          background: `
            radial-gradient(circle at ${position.x + 16}px ${position.y + 16}px, rgba(139, 92, 246, 0.3) 0%, transparent 60%),
            linear-gradient(135deg, #0a0f1c 0%, #1a1332 25%, #0f1419 50%, #1f0e1a 75%, #0b0e13 100%),
            radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(236, 72, 153, 0.15) 0%, transparent 50%)
          `,
          boxShadow: `
            inset 0 1px 0 rgba(255,255,255,0.1),
            inset 0 -1px 0 rgba(0,0,0,0.5),
            0 10px 30px rgba(0,0,0,0.3),
            0 1px 3px rgba(0,0,0,0.2)
          `,
          touchAction: 'none'
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.005 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        {/* Static Grid Overlay - no animation for performance */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ opacity: isHovering ? 0.6 : 0.3, transition: 'opacity 0.3s' }}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={`v-${i}`}
              className="absolute top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent"
              style={{ left: `${(i + 1) * 16.66}%` }}
            />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={`h-${i}`}
              className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
              style={{ top: `${(i + 1) * 16.66}%` }}
            />
          ))}
        </div>

        {/* Ripple Effects */}
        {!shouldReduceMotion && (
          <AnimatePresence>
            {ripples.map((ripple) => (
              <motion.div
                key={ripple.id}
                className="absolute rounded-full border-2 border-white/30 pointer-events-none"
                style={{
                  left: ripple.x - 25,
                  top: ripple.y - 25,
                  width: 50,
                  height: 50,
                }}
                initial={{ scale: 0, opacity: 0.8 }}
                animate={{ scale: 3, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            ))}
          </AnimatePresence>
        )}

        {/* Floating Particles - only render if tier allows */}
        {!shouldReduceMotion && particleCount > 0 && Array.from({ length: particleCount }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/40 rounded-full pointer-events-none particle-drift"
            style={{
              left: `${10 + (i * 10)}%`,
              top: `${15 + (i * 8)}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + (i * 0.5)}s`,
            }}
          />
        ))}

        {/* Axis Labels */}
        <div className="absolute left-6 right-6 bottom-5 flex justify-between pointer-events-none">
          <span className="text-xs font-semibold tracking-wider bg-gradient-to-r from-blue-300 to-cyan-200 bg-clip-text text-transparent">
            Simple
          </span>
          <span className="text-xs font-semibold tracking-wider bg-gradient-to-r from-purple-300 to-pink-200 bg-clip-text text-transparent">
            Refined
          </span>
        </div>

        {/* Handle - uses transform3d via ref for GPU acceleration */}
        <div
          ref={handleRef}
          className={`absolute will-change-transform flex items-center justify-center cursor-pointer ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          style={{
            width: HANDLE_SIZE,
            height: HANDLE_SIZE,
            transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
            transition: shouldReduceMotion ? 'none' : 'box-shadow 0.2s ease-out',
            boxShadow: isDragging
              ? '0 0 30px rgba(139, 92, 246, 0.8), 0 0 60px rgba(139, 92, 246, 0.4)'
              : '0 0 20px rgba(139, 92, 246, 0.5), 0 0 40px rgba(139, 92, 246, 0.2)'
          }}
        >
          {/* Main Handle */}
          <div
            className="w-full h-full rounded-full relative"
            style={{
              background: `
                radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9) 0%, rgba(139, 92, 246, 0.9) 50%, rgba(99, 102, 241, 0.8) 100%),
                linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #ec4899 100%)
              `,
              boxShadow: `
                inset 0 1px 2px rgba(255,255,255,0.3),
                inset 0 -1px 2px rgba(0,0,0,0.2),
                0 4px 12px rgba(139, 92, 246, 0.4),
                0 2px 6px rgba(0,0,0,0.3)
              `,
              transform: isDragging && !shouldReduceMotion ? 'scale(1.15) rotate(180deg)' : 'scale(1)',
              transition: shouldReduceMotion ? 'none' : 'transform 0.2s ease-out',
            }}
          >
            {/* Inner Glow */}
            <div
              className="absolute inset-1 rounded-full"
              style={{
                background: `radial-gradient(circle, rgba(255,255,255,0.6) 0%, transparent 70%)`,
                opacity: isDragging ? 1 : 0.7,
              }}
            />

            {/* Center Dot */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="w-2 h-2 rounded-full bg-white/90 shadow-lg"
                style={{
                  transform: isDragging && !shouldReduceMotion ? 'scale(1.2)' : 'scale(1)',
                  transition: shouldReduceMotion ? 'none' : 'transform 0.2s ease-out',
                }}
              />
            </div>
          </div>

          {/* Outer Glow Ring - only animate if motion allowed */}
          {!shouldReduceMotion && (
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `conic-gradient(from 0deg, transparent, rgba(139, 92, 246, 0.3), transparent)`,
                transform: isDragging ? 'scale(1.5)' : 'scale(1.2)',
                opacity: isDragging ? 0.8 : 0.4,
                transition: 'transform 0.3s ease-out, opacity 0.3s ease-out',
                animation: isDragging ? 'spin 2s linear infinite' : 'none',
              }}
            />
          )}
        </div>

        {/* Interactive Glow Effect - uses transform3d */}
        {(isDragging || isHovering) && !shouldReduceMotion && (
          <div
            ref={glowRef}
            className="absolute rounded-full pointer-events-none will-change-transform"
            style={{
              width: GLOW_SIZE,
              height: GLOW_SIZE,
              background: `radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)`,
              transform: `translate3d(${position.x - GLOW_SIZE / 2 + HANDLE_SIZE / 2}px, ${position.y - GLOW_SIZE / 2 + HANDLE_SIZE / 2}px, 0)`,
              opacity: 1,
              transition: 'opacity 0.3s',
            }}
          />
        )}
      </motion.div>

      {/* Parameter Display */}
      <motion.div
        className="mt-6 flex justify-between items-center"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.6, delay: 0.3 }}
      >
        <motion.div
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
        >
          <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-400 to-cyan-400" />
          <span className="text-xs font-semibold text-blue-200">
            Energy: {Math.round(value.energy * 100)}%
          </span>
        </motion.div>

        <motion.div
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-400/30"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
        >
          <div className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-400 to-pink-400" />
          <span className="text-xs font-semibold text-purple-200">
            Sophistication: {Math.round(value.sophistication * 100)}%
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
};
