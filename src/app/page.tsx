'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { AtmosController } from '@/components/AtmosController';
import { useMotionPreferences } from '@/components/MotionProvider';

export default function HomePage() {
  const { shouldReduceMotion } = useMotionPreferences();

  return (
    <main className="min-h-screen safe-area-padding relative">
      {/* Clean, focused container */}
      <div className="flex items-center justify-center min-h-screen p-4">
        <motion.div
          className="w-full max-w-lg mx-auto p-8 rounded-3xl glass-surface"
          initial={shouldReduceMotion ? false : { y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: "easeOut" }}
        >
          <AtmosController />
        </motion.div>
      </div>
    </main>
  );
}