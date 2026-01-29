'use client';

import React, { useCallback, useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMotionPreferences } from './MotionProvider';
import { scheduleRafWrite } from '@/lib/rafBatcher';

interface SocialDensitySliderProps {
  value: number; // 0-1
  onChange: (value: number) => void;
  disabled?: boolean;
}

const HANDLE_WIDTH = 56; // w-14 = 56px

export const SocialDensitySlider: React.FC<SocialDensitySliderProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const sliderRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [sliderWidth, setSliderWidth] = useState(0);

  const { shouldReduceMotion, tier } = useMotionPreferences();

  // Track slider width for calculations
  useEffect(() => {
    const updateWidth = () => {
      if (sliderRef.current) {
        setSliderWidth(sliderRef.current.getBoundingClientRect().width);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Update handle position using transform3d (GPU-accelerated)
  useEffect(() => {
    const handleX = sliderWidth > 0 ? value * (sliderWidth - HANDLE_WIDTH) + 4 : 4;

    scheduleRafWrite(() => {
      if (handleRef.current) {
        handleRef.current.style.transform = `translate3d(${handleX}px, 0, 0)`;
      }
      if (progressRef.current) {
        progressRef.current.style.width = `${value * 100}%`;
      }
    });
  }, [value, sliderWidth]);

  const getLabel = (val: number): string => {
    if (val < 0.3) return 'Individual Focus';
    if (val < 0.7) return 'Balanced Social';
    return 'Social Gathering';
  };

  const getIcon = (val: number): string => {
    if (val < 0.3) return '\u{1F464}'; // person silhouette
    if (val < 0.7) return '\u{1F465}'; // busts
    return '\u{1F46B}'; // couple
  };

  const handlePointerDown = useCallback((event: React.PointerEvent) => {
    if (disabled) return;

    event.preventDefault();
    setIsDragging(true);

    const rect = sliderRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left;
    const newValue = Math.max(0, Math.min(1, x / rect.width));
    onChange(newValue);

    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  }, [disabled, onChange]);

  const handlePointerMove = useCallback((event: React.PointerEvent) => {
    if (!isDragging || disabled) return;

    event.preventDefault();

    const rect = sliderRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left;
    const newValue = Math.max(0, Math.min(1, x / rect.width));
    onChange(newValue);
  }, [isDragging, disabled, onChange]);

  const handlePointerUp = useCallback((event: React.PointerEvent) => {
    if (!isDragging) return;

    setIsDragging(false);
    (event.target as HTMLElement).releasePointerCapture(event.pointerId);
  }, [isDragging]);

  const handleClick = useCallback((event: React.MouseEvent) => {
    if (disabled || isDragging) return;

    const rect = sliderRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left;
    const newValue = Math.max(0, Math.min(1, x / rect.width));
    onChange(newValue);
  }, [disabled, isDragging, onChange]);

  // Particle count based on performance tier
  const particleCount = tier === 'high' ? 5 : tier === 'medium' ? 2 : 0;

  // Calculate initial handle position
  const initialHandleX = sliderWidth > 0 ? value * (sliderWidth - HANDLE_WIDTH) + 4 : 4;

  return (
    <div className="w-full">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between mb-6"
        initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: "easeOut" }}
      >
        <motion.div
          className="flex items-center gap-3"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <span
            className="text-xl p-2 rounded-xl"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
              backdropFilter: tier !== 'low' ? 'blur(10px)' : 'none',
              border: '1px solid rgba(255,255,255,0.2)',
              animation: shouldReduceMotion ? 'none' : 'subtle-pulse 3s ease-in-out infinite',
            }}
          >
            {getIcon(value)}
          </span>
          <span className="text-sm font-bold tracking-[0.2em] uppercase bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
            Social Density
          </span>
        </motion.div>

        <motion.div
          className="px-3 py-1.5 rounded-full bg-gradient-to-r from-orange-500/20 to-pink-500/20 border border-orange-400/30"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
        >
          <span className="text-sm font-medium text-orange-200">
            {getLabel(value)}
          </span>
        </motion.div>
      </motion.div>

      {/* Slider Track */}
      <motion.div
        ref={sliderRef}
        className={`relative h-16 rounded-3xl cursor-pointer overflow-hidden ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        style={{
          background: `
            linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%),
            linear-gradient(90deg, rgba(251, 146, 60, 0.1) 0%, rgba(236, 72, 153, 0.1) 50%, rgba(147, 51, 234, 0.1) 100%)
          `,
          backdropFilter: tier !== 'low' ? 'blur(20px)' : 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.2)',
          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1), 0 10px 25px rgba(0,0,0,0.2)',
          touchAction: 'none'
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onClick={handleClick}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        {/* Progress Fill - uses width instead of transform for this element */}
        <div
          ref={progressRef}
          className="absolute left-0 top-0 h-full rounded-3xl overflow-hidden"
          style={{
            width: `${value * 100}%`,
            background: `
              linear-gradient(90deg,
                rgba(251, 146, 60, 0.3) 0%,
                rgba(236, 72, 153, 0.3) 50%,
                rgba(147, 51, 234, 0.3) 100%
              )
            `,
            boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.2)',
            transition: shouldReduceMotion ? 'none' : 'width 0.1s ease-out',
          }}
        >
          {/* Shimmer effect - only if motion allowed */}
          {!shouldReduceMotion && tier !== 'low' && (
            <div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              style={{
                animation: 'shimmer 2s ease-in-out infinite',
              }}
            />
          )}
        </div>

        {/* Slider Handle - uses transform3d via ref */}
        <div
          ref={handleRef}
          className={`absolute top-1 w-14 h-14 rounded-2xl flex items-center justify-center text-lg shadow-2xl will-change-transform ${
            disabled ? 'cursor-not-allowed' : 'cursor-pointer'
          }`}
          style={{
            transform: `translate3d(${initialHandleX}px, 0, 0)`,
            background: `
              radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9) 0%, rgba(251, 146, 60, 0.8) 50%, rgba(236, 72, 153, 0.7) 100%),
              linear-gradient(135deg, #fb923c 0%, #ec4899 50%, #9333ea 100%)
            `,
            boxShadow: isDragging
              ? '0 15px 40px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.5), 0 0 30px rgba(251, 146, 60, 0.6)'
              : '0 10px 30px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.4), inset 0 -1px 2px rgba(0,0,0,0.2), 0 0 20px rgba(251, 146, 60, 0.4)',
            transition: shouldReduceMotion ? 'none' : 'box-shadow 0.2s ease-out',
          }}
        >
          {/* Inner glow */}
          <div
            className="absolute inset-1 rounded-xl"
            style={{
              background: 'radial-gradient(circle, rgba(255,255,255,0.6) 0%, transparent 70%)',
              opacity: isDragging ? 1 : 0.7,
            }}
          />

          {/* Icon */}
          <span
            className="relative z-10 text-white drop-shadow-lg font-bold"
            style={{
              transform: isDragging && !shouldReduceMotion ? 'scale(1.1)' : 'scale(1)',
              transition: shouldReduceMotion ? 'none' : 'transform 0.2s ease-out',
            }}
          >
            {getIcon(value)}
          </span>

          {/* Rotating glow ring - only if motion allowed */}
          {!shouldReduceMotion && (
            <div
              className="absolute inset-0 rounded-2xl"
              style={{
                background: 'conic-gradient(from 0deg, transparent, rgba(251, 146, 60, 0.4), transparent)',
                opacity: isDragging ? 0.8 : 0.4,
                animation: 'spin 3s linear infinite',
              }}
            />
          )}
        </div>

        {/* Tick Marks */}
        <div className="absolute inset-0 flex items-center justify-between px-7 pointer-events-none">
          {[0, 0.25, 0.5, 0.75, 1].map((tick, index) => (
            <div
              key={tick}
              className="flex flex-col items-center gap-1"
              style={{
                opacity: shouldReduceMotion ? 1 : undefined,
                animation: shouldReduceMotion ? 'none' : `fadeIn 0.6s ease-out ${index * 0.1}s both`,
              }}
            >
              <div
                className={`w-1 h-6 rounded-full ${
                  value >= tick
                    ? 'bg-gradient-to-t from-orange-400 to-pink-400 shadow-lg'
                    : 'bg-white/20'
                }`}
                style={{
                  transform: value >= tick && !shouldReduceMotion ? 'scale(1.1)' : 'scale(1)',
                  transition: shouldReduceMotion ? 'none' : 'transform 0.3s ease-out, background 0.3s',
                }}
              />
            </div>
          ))}
        </div>

        {/* Floating particles - only render if tier allows */}
        {!shouldReduceMotion && particleCount > 0 && Array.from({ length: particleCount }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/40 rounded-full pointer-events-none particle-drift"
            style={{
              left: `${20 + (i * 15)}%`,
              top: `${30 + (i % 2) * 40}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${2 + (i * 0.3)}s`,
            }}
          />
        ))}
      </motion.div>

      {/* Scale Labels */}
      <motion.div
        className="flex justify-between mt-4 px-2"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.6, delay: 0.3 }}
      >
        {['Individual', 'Balanced', 'Social'].map((label) => (
          <span
            key={label}
            className="text-xs font-medium bg-gradient-to-r from-orange-300 to-pink-300 bg-clip-text text-transparent"
          >
            {label}
          </span>
        ))}
      </motion.div>

      {/* Value Display */}
      <motion.div
        className="mt-4 text-center"
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.6, delay: 0.5 }}
      >
        <motion.div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500/20 to-pink-500/20 border border-orange-400/30"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
        >
          <div className="w-2 h-2 rounded-full bg-gradient-to-r from-orange-400 to-pink-400" />
          <span className="text-sm font-bold text-orange-200">
            {Math.round(value * 100)}% Social Intensity
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
};
