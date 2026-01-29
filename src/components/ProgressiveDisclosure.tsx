'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface ProgressiveDisclosureProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  icon?: string;
  badge?: string;
}

export const ProgressiveDisclosure: React.FC<ProgressiveDisclosureProps> = ({
  title,
  children,
  defaultOpen = false,
  icon,
  badge,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isHovering, setIsHovering] = useState(false);

  const toggleOpen = () => setIsOpen(!isOpen);

  return (
    <div className="w-full">
      {/* Ultra-Premium Header */}
      <motion.button
        className="relative w-full flex items-center justify-between p-5 rounded-3xl overflow-hidden backdrop-blur-xl border border-white/10"
        style={{
          background: `
            linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%),
            radial-gradient(circle at top left, rgba(139, 92, 246, 0.08) 0%, transparent 50%),
            radial-gradient(circle at bottom right, rgba(59, 130, 246, 0.06) 0%, transparent 50%)
          `,
          boxShadow: `
            0 8px 32px rgba(0,0,0,0.3),
            inset 0 1px 0 rgba(255,255,255,0.2),
            inset 0 -1px 0 rgba(0,0,0,0.1)
          `
        }}
        onClick={toggleOpen}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        whileHover={{ 
          scale: 1.02,
          y: -2,
          boxShadow: `
            0 12px 48px rgba(0,0,0,0.4),
            inset 0 1px 0 rgba(255,255,255,0.3),
            inset 0 -1px 0 rgba(0,0,0,0.1)
          `
        }}
        whileTap={{ scale: 0.98 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Animated background particles */}
        {Array.from({ length: 4 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white/30 rounded-full"
            style={{
              left: `${15 + (i * 20)}%`,
              top: `${20 + (i % 2) * 60}%`,
            }}
            animate={{
              y: [0, -6, 0],
              opacity: [0.2, 0.6, 0.2],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 2 + (i * 0.4),
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        <div className="relative z-10 flex items-center gap-4">
          {icon && (
            <motion.div
              className="p-2.5 rounded-xl"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.08) 100%)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)'
              }}
              animate={{
                rotate: [0, 10, -10, 0],
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <span className="text-lg" role="img" aria-label={title}>
                {icon}
              </span>
            </motion.div>
          )}
          
          <motion.span 
            className="text-sm font-bold tracking-[0.2em] uppercase bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            {title}
          </motion.span>
          
          {badge && (
            <motion.div
              className="px-3 py-1.5 rounded-full border border-blue-400/30"
              style={{
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
                backdropFilter: 'blur(10px)'
              }}
              whileHover={{ scale: 1.1 }}
              animate={{
                boxShadow: [
                  '0 4px 12px rgba(59, 130, 246, 0.2)',
                  '0 8px 24px rgba(139, 92, 246, 0.3)',
                  '0 4px 12px rgba(59, 130, 246, 0.2)'
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="text-xs font-semibold text-blue-200">
                {badge}
              </span>
            </motion.div>
          )}
        </div>
        
        <motion.div
          className="relative z-10 p-2 rounded-xl"
          style={{
            background: isHovering 
              ? 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.08) 100%)'
              : 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.04) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.1)'
          }}
          animate={{ 
            rotate: isOpen ? 90 : 0,
            scale: isHovering ? 1.1 : 1,
          }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 20,
          }}
        >
          <ChevronRightIcon className="w-5 h-5 text-white/80 drop-shadow-sm" />
        </motion.div>

        {/* Hover gradient overlay */}
        <motion.div
          className="absolute inset-0 rounded-3xl"
          style={{
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)'
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovering ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />

        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-3xl"
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </motion.button>

      {/* Ultra-Premium Content Container */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
            }}
            className="overflow-hidden"
          >
            <motion.div 
              className="relative mt-4 p-6 rounded-3xl border border-white/10 backdrop-blur-xl overflow-hidden"
              style={{
                background: `
                  linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%),
                  radial-gradient(circle at center, rgba(139, 92, 246, 0.05) 0%, transparent 70%)
                `,
                boxShadow: `
                  inset 0 1px 0 rgba(255,255,255,0.1),
                  0 8px 32px rgba(0,0,0,0.2)
                `
              }}
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              {/* Floating particles inside content */}
              {Array.from({ length: 3 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-purple-400/40 rounded-full"
                  style={{
                    left: `${20 + (i * 25)}%`,
                    top: `${15 + (i * 20)}%`,
                  }}
                  animate={{
                    y: [0, -8, 0],
                    opacity: [0.2, 0.7, 0.2],
                  }}
                  transition={{
                    duration: 2.5 + (i * 0.3),
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              ))}

              <div className="relative z-10">
                {children}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};