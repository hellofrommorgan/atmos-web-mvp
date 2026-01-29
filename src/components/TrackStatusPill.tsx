'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface TrackStatusPillProps {
  label: string;
  value: string;
  variant?: 'default' | 'warning' | 'error' | 'success';
  icon?: string;
  isLoading?: boolean;
}

export const TrackStatusPill: React.FC<TrackStatusPillProps> = ({
  label,
  value,
  variant = 'default',
  icon,
  isLoading = false,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'warning':
        return {
          background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.15) 100%)',
          border: '1px solid rgba(251, 191, 36, 0.4)',
          textColor: 'text-yellow-200',
          glowColor: 'rgba(251, 191, 36, 0.3)',
          gradientText: 'from-yellow-300 to-amber-300'
        };
      case 'error':
        return {
          background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.15) 100%)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          textColor: 'text-red-200',
          glowColor: 'rgba(239, 68, 68, 0.3)',
          gradientText: 'from-red-300 to-rose-300'
        };
      case 'success':
        return {
          background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(21, 128, 61, 0.15) 100%)',
          border: '1px solid rgba(34, 197, 94, 0.4)',
          textColor: 'text-green-200',
          glowColor: 'rgba(34, 197, 94, 0.3)',
          gradientText: 'from-green-300 to-emerald-300'
        };
      default:
        return {
          background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
          border: '1px solid rgba(255,255,255,0.2)',
          textColor: 'text-white/90',
          glowColor: 'rgba(139, 92, 246, 0.2)',
          gradientText: 'from-white to-gray-200'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <motion.div
      className="relative px-4 py-3 rounded-2xl backdrop-blur-xl overflow-hidden"
      style={{
        background: styles.background,
        border: styles.border,
        boxShadow: `0 10px 25px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.1)`
      }}
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 25,
        delay: Math.random() * 0.15,
      }}
      whileHover={{ 
        scale: 1.05,
        y: -2,
        boxShadow: `0 15px 35px ${styles.glowColor}, inset 0 1px 0 rgba(255,255,255,0.2)`
      }}
    >
      {/* Animated background particles */}
      {Array.from({ length: 3 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white/30 rounded-full"
          style={{
            left: `${20 + (i * 25)}%`,
            top: `${30 + (i % 2) * 40}%`,
          }}
          animate={{
            y: [0, -5, 0],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: 2 + (i * 0.5),
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
      
      {/* Main content */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {icon && (
            <motion.span 
              className="text-base" 
              role="img" 
              aria-label={label}
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {icon}
            </motion.span>
          )}
          <span className={`text-xs font-bold tracking-[0.15em] uppercase bg-gradient-to-r ${styles.gradientText} bg-clip-text text-transparent`}>
            {label}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {isLoading && (
            <motion.div
              className="relative"
            >
              <motion.div
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  background: `radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.4) 100%)`
                }}
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              
              {/* Pulsing ring */}
              <motion.div
                className="absolute inset-0 rounded-full border border-white/40"
                animate={{
                  scale: [1, 2, 1],
                  opacity: [0.8, 0, 0.8],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            </motion.div>
          )}
          
          <motion.span 
            className="text-sm font-bold text-white drop-shadow-sm"
            whileHover={{ scale: 1.1 }}
          >
            {value}
          </motion.span>
        </div>
      </div>
      
      {/* Subtle shimmer effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </motion.div>
  );
};