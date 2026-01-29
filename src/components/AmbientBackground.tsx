'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface AmbientBackgroundProps {
  className?: string;
  intensity?: 'subtle' | 'normal' | 'intense';
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({
  className = '',
  intensity = 'normal'
}) => {
  const intensityConfig = {
    subtle: { opacity: 0.3, scale: 0.8, blur: 60 },
    normal: { opacity: 0.5, scale: 1, blur: 80 },
    intense: { opacity: 0.7, scale: 1.2, blur: 100 }
  };

  const config = intensityConfig[intensity];

  return (
    <div className={`fixed inset-0 overflow-hidden pointer-events-none ${className}`} style={{ zIndex: -1 }}>
      {/* Main gradient orbs */}
      <motion.div
        className="absolute"
        style={{
          top: '10%',
          left: '15%',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)',
          filter: `blur(${config.blur}px)`,
        }}
        animate={{
          scale: [config.scale, config.scale * 1.2, config.scale],
          opacity: [config.opacity, config.opacity * 1.3, config.opacity],
          x: [0, 50, -30, 0],
          y: [0, -20, 30, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="absolute"
        style={{
          top: '60%',
          right: '10%',
          width: '350px',
          height: '350px',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.35) 0%, transparent 70%)',
          filter: `blur(${config.blur}px)`,
        }}
        animate={{
          scale: [config.scale * 0.9, config.scale * 1.1, config.scale * 0.9],
          opacity: [config.opacity * 0.8, config.opacity * 1.2, config.opacity * 0.8],
          x: [0, -40, 20, 0],
          y: [0, 25, -15, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="absolute"
        style={{
          bottom: '20%',
          left: '30%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.3) 0%, transparent 70%)',
          filter: `blur(${config.blur}px)`,
        }}
        animate={{
          scale: [config.scale * 0.8, config.scale * 1.3, config.scale * 0.8],
          opacity: [config.opacity * 0.7, config.opacity * 1.4, config.opacity * 0.7],
          x: [0, 30, -50, 0],
          y: [0, -30, 15, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Smaller accent orbs */}
      <motion.div
        className="absolute"
        style={{
          top: '30%',
          right: '40%',
          width: '200px',
          height: '200px',
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.25) 0%, transparent 70%)',
          filter: `blur(${config.blur * 0.7}px)`,
        }}
        animate={{
          scale: [config.scale * 0.6, config.scale * 1.4, config.scale * 0.6],
          opacity: [config.opacity * 0.5, config.opacity * 1.5, config.opacity * 0.5],
          rotate: [0, 360],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      <motion.div
        className="absolute"
        style={{
          top: '70%',
          left: '60%',
          width: '180px',
          height: '180px',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.2) 0%, transparent 70%)',
          filter: `blur(${config.blur * 0.8}px)`,
        }}
        animate={{
          scale: [config.scale * 0.7, config.scale * 1.2, config.scale * 0.7],
          opacity: [config.opacity * 0.6, config.opacity * 1.3, config.opacity * 0.6],
          rotate: [360, 0],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* Dynamic light rays */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `
            conic-gradient(from 0deg at 20% 30%, 
              transparent 0deg, 
              rgba(139, 92, 246, 0.1) 45deg, 
              transparent 90deg,
              rgba(59, 130, 246, 0.08) 135deg,
              transparent 180deg,
              rgba(236, 72, 153, 0.06) 225deg,
              transparent 270deg,
              rgba(6, 182, 212, 0.05) 315deg,
              transparent 360deg
            )
          `,
          filter: `blur(${config.blur * 1.5}px)`,
        }}
        animate={{
          rotate: [0, 360],
        }}
        transition={{
          duration: 60,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* Animated noise texture overlay */}
      <motion.div
        className="absolute inset-0 mix-blend-soft-light"
        style={{
          background: `
            radial-gradient(circle at 40% 60%, rgba(255,255,255,0.02) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.03) 0%, transparent 50%),
            radial-gradient(circle at 10% 80%, rgba(59, 130, 246, 0.02) 0%, transparent 50%)
          `,
          filter: 'contrast(1.1) brightness(1.05)',
        }}
        animate={{
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
};