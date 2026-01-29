'use client';

import React from 'react';
import { MotionProvider } from '@/components/MotionProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionProvider>{children}</MotionProvider>;
}
