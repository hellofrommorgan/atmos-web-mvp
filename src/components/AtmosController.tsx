'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { PlayIcon, PauseIcon, ForwardIcon, Cog6ToothIcon } from '@heroicons/react/24/solid';
import { XYPad } from './XYPad';
import { SocialDensitySlider } from './SocialDensitySlider';
import { TrackStatusPill } from './TrackStatusPill';
import { ProgressiveDisclosure } from './ProgressiveDisclosure';
import { useAtmosStore } from '@/store/atmosStore';
import { getWebAudioEngine } from '@/services/webAudioEngine';
import { isDemoMode } from '@/config/env';
import { AtmosParams, XYValue } from '@/types';

// Debounced callback hook
const useDebouncedCallback = <T extends unknown[]>(
  callback: (...args: T) => void,
  delay: number
): ((...args: T) => void) => {
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

  return useCallback(
    (...args: T) => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }

      const timer = setTimeout(() => {
        callback(...args);
      }, delay);

      setDebounceTimer(timer);
    },
    [callback, delay, debounceTimer]
  );
};

export const AtmosController: React.FC = () => {
  const {
    params,
    playback,
    engineStatus,
    setParams,
    setPlayback,
    setEngineStatus,
    getIsPlaying,
    getIsReady,
  } = useAtmosStore();

  const [isBootstrapping, setIsBootstrapping] = useState(true);

  // Initialize audio engine
  useEffect(() => {
    let mounted = true;

    const initEngine = async () => {
      try {
        await getWebAudioEngine().bootstrap(params);
        if (mounted) {
          setIsBootstrapping(false);
        }
      } catch (error) {
        if (mounted) {
          setPlayback('error');
          setEngineStatus({
            lastError: error instanceof Error ? error.message : 'Bootstrap failed',
          });
          setIsBootstrapping(false);
        }
      }
    };

    initEngine();

    // Subscribe to engine updates
    const unsubscribe = getWebAudioEngine().subscribe((snapshot) => {
      if (!mounted) return;

      setEngineStatus({
        queueDepth: snapshot.queueDepth,
        activeBufferMinutes: snapshot.activeBufferMinutes,
        pipelineHours: snapshot.pipelineHours,
        outputRoute: snapshot.outputRoute,
        provider: snapshot.provider,
        lastError: snapshot.lastError,
        uptimeSeconds: snapshot.uptimeSeconds,
        isReady: snapshot.isReady,
        currentTrack: snapshot.currentTrack,
      });

      setPlayback(snapshot.isPlaying ? 'playing' : 'paused');
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [setPlayback, setEngineStatus]);

  // Debounced parameter updates
  const debouncedSetParameters = useDebouncedCallback((nextParams: AtmosParams) => {
    getWebAudioEngine().setParameters(nextParams);
  }, 2200);

  // Handle XY pad changes
  const handleXYChange = useCallback(
    (xyValue: XYValue) => {
      const nextParams = { ...params, ...xyValue };
      setParams(xyValue);
      debouncedSetParameters(nextParams);
    },
    [params, setParams, debouncedSetParameters]
  );

  // Handle social density changes
  const handleSocialChange = useCallback(
    (socialDensity: number) => {
      const nextParams = { ...params, socialDensity };
      setParams({ socialDensity });
      debouncedSetParameters(nextParams);
    },
    [params, setParams, debouncedSetParameters]
  );

  // Playback controls
  const handleTogglePlayback = useCallback(async () => {
    try {
      await getWebAudioEngine().toggle();
    } catch (error) {
      console.error('Toggle playback failed:', error);
    }
  }, []);

  const handleSkipToNext = useCallback(async () => {
    try {
      await getWebAudioEngine().skipToNext();
    } catch (error) {
      console.error('Skip to next failed:', error);
    }
  }, []);

  // Status labels
  const statusLabel = useMemo(() => {
    if (isBootstrapping) return 'Initializing';
    if (playback === 'loading') return 'Loading';
    if (playback === 'playing') return 'Live';
    if (playback === 'error') return 'Error';
    return 'Ready';
  }, [isBootstrapping, playback]);

  const statusVariant = useMemo(() => {
    if (playback === 'error') return 'error';
    if (playback === 'loading' || isBootstrapping) return 'warning';
    if (playback === 'playing') return 'success';
    return 'default';
  }, [playback, isBootstrapping]);

  return (
    <div className="max-w-lg mx-auto space-y-8 p-6">
      {/* Ultra-Premium Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <motion.div
          className="flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <motion.div
            className="w-2 h-8 bg-gradient-to-b from-purple-400 via-blue-400 to-cyan-400 rounded-full"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.8, 1, 0.8],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent tracking-tight">
            Atmos
          </h1>
          <motion.span
            className="text-lg font-light text-white/60 tracking-wide"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Spatial Mix
          </motion.span>
        </motion.div>
        
        <motion.button
          className="relative p-3 rounded-2xl border border-white/20 hover:border-white/40 transition-all duration-300"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
          }}
          whileHover={{ 
            scale: 1.05,
            boxShadow: '0 12px 48px rgba(139, 92, 246, 0.3), inset 0 1px 0 rgba(255,255,255,0.3)'
          }}
          whileTap={{ scale: 0.98 }}
        >
          <motion.div
            animate={{ rotate: 0 }}
            whileHover={{ rotate: 90 }}
            transition={{ duration: 0.3 }}
          >
            <Cog6ToothIcon className="w-5 h-5 text-white/80" />
          </motion.div>
          
          {/* Subtle glow effect */}
          <motion.div
            className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-400/20 to-blue-400/20"
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          />
        </motion.button>
      </motion.div>

      {/* Enhanced Status Row */}
      <motion.div
        className="flex items-center justify-between p-4 rounded-3xl"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
        whileHover={{ 
          scale: 1.02,
          boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
        }}
      >
        <motion.div
          className="flex items-center gap-3"
          whileHover={{ scale: 1.05 }}
        >
          <TrackStatusPill
            label="Status"
            value={statusLabel}
            variant={statusVariant}
            isLoading={isBootstrapping || playback === 'loading'}
          />
        </motion.div>
        
        <motion.div
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10"
          whileHover={{ scale: 1.05 }}
        >
          <motion.div
            className="w-2 h-2 rounded-full bg-green-400"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.6, 1, 0.6],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <span className="text-xs font-medium text-white/70 tracking-wide">
            {engineStatus.outputRoute || 'Web Audio'}
          </span>
        </motion.div>
      </motion.div>

      {/* Ultra-Premium Demo Mode Indicator */}
      {isDemoMode() && (
        <motion.div
          className="relative p-5 rounded-3xl overflow-hidden"
          style={{
            background: `
              linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(147, 51, 234, 0.15) 100%),
              linear-gradient(45deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)
            `,
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            boxShadow: '0 20px 40px rgba(59, 130, 246, 0.1), inset 0 1px 0 rgba(255,255,255,0.1)'
          }}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          whileHover={{ 
            scale: 1.02,
            boxShadow: '0 25px 50px rgba(59, 130, 246, 0.2), inset 0 1px 0 rgba(255,255,255,0.2)'
          }}
        >
          {/* Animated background particles */}
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-blue-400/40 rounded-full"
              style={{
                left: `${20 + (i * 12)}%`,
                top: `${30 + (i % 3) * 20}%`,
              }}
              animate={{
                y: [0, -8, 0],
                opacity: [0.2, 0.8, 0.2],
                scale: [0.8, 1.2, 0.8],
              }}
              transition={{
                duration: 2 + (i * 0.3),
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
          
          <div className="relative z-10">
            <motion.div 
              className="flex items-center gap-3 mb-3"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <motion.span 
                className="text-lg"
                animate={{
                  rotate: [0, 15, -15, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                🎭
              </motion.span>
              <span className="text-base font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent tracking-wide">
                Demo Mode Active
              </span>
            </motion.div>
            
            <motion.p 
              className="text-sm text-blue-100/80 leading-relaxed"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              Using mock audio generation. Set{' '}
              <code className="px-2 py-0.5 rounded bg-blue-400/20 text-blue-200 font-mono text-xs">
                DEMO_MODE=false
              </code>
              {' '}for real Mubert integration.
            </motion.p>
          </div>
        </motion.div>
      )}

      {/* XY Pad */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
      >
        <XYPad
          value={{ energy: params.energy, sophistication: params.sophistication }}
          onChange={handleXYChange}
          disabled={!getIsReady() || playback === 'error'}
        />
      </motion.div>

      {/* Social Density Slider */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
      >
        <SocialDensitySlider
          value={params.socialDensity}
          onChange={handleSocialChange}
          disabled={!getIsReady() || playback === 'error'}
        />
      </motion.div>

      {/* Ultra-Premium Controls */}
      <motion.div
        className="flex gap-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
      >
        <motion.button
          className="flex-1 relative flex items-center justify-center gap-3 py-5 rounded-3xl font-bold disabled:cursor-not-allowed overflow-hidden"
          style={{
            background: getIsReady() 
              ? 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%)'
              : 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
            boxShadow: getIsReady()
              ? '0 20px 40px rgba(139, 92, 246, 0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
              : '0 10px 20px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}
          onClick={handleTogglePlayback}
          disabled={!getIsReady() || playback === 'error'}
          whileHover={{ 
            scale: getIsReady() ? 1.05 : 1,
            boxShadow: getIsReady() 
              ? '0 25px 50px rgba(139, 92, 246, 0.4), inset 0 1px 0 rgba(255,255,255,0.3)'
              : undefined
          }}
          whileTap={{ scale: getIsReady() ? 0.95 : 1 }}
        >
          {/* Animated background gradient */}
          {getIsReady() && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-purple-400/20 via-transparent to-blue-400/20"
              animate={{
                x: ['-100%', '100%'],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          )}
          
          <motion.div
            className="relative z-10 flex items-center gap-3"
            animate={{
              scale: getIsPlaying() ? [1, 1.05, 1] : 1,
            }}
            transition={{
              duration: 0.5,
              repeat: getIsPlaying() ? Infinity : 0,
            }}
          >
            <motion.div
              animate={{
                rotate: getIsPlaying() ? 0 : 0,
                scale: getIsPlaying() ? 1 : 1,
              }}
              transition={{ duration: 0.3 }}
            >
              {getIsPlaying() ? (
                <PauseIcon className="w-6 h-6 text-white drop-shadow-lg" />
              ) : (
                <PlayIcon className="w-6 h-6 text-white drop-shadow-lg" />
              )}
            </motion.div>
            <span className="text-base tracking-[0.2em] uppercase text-white font-bold drop-shadow-lg">
              {getIsPlaying() ? 'Pause' : 'Play'}
            </span>
          </motion.div>
          
          {/* Pulse effect when playing */}
          {getIsPlaying() && (
            <motion.div
              className="absolute inset-0 rounded-3xl"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)'
              }}
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0, 0.5, 0],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          )}
        </motion.button>

        <motion.button
          className="relative px-6 py-5 rounded-3xl disabled:cursor-not-allowed overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)',
            boxShadow: '0 15px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.1)'
          }}
          onClick={handleSkipToNext}
          disabled={!getIsReady() || playback === 'error'}
          whileHover={{ 
            scale: getIsReady() ? 1.1 : 1,
            boxShadow: getIsReady() 
              ? '0 20px 40px rgba(139, 92, 246, 0.2), inset 0 1px 0 rgba(255,255,255,0.2)'
              : undefined
          }}
          whileTap={{ scale: getIsReady() ? 0.9 : 1 }}
        >
          {/* Hover effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-purple-400/10 to-blue-400/10 rounded-3xl"
            initial={{ opacity: 0 }}
            whileHover={{ opacity: getIsReady() ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          />
          
          <motion.div
            className="relative z-10"
            whileHover={{ x: getIsReady() ? 2 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ForwardIcon className="w-6 h-6 text-white/90 drop-shadow-lg" />
          </motion.div>
        </motion.button>
      </motion.div>

      {/* Ultra-Premium Status Grid */}
      <motion.div
        className="grid grid-cols-3 gap-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
      >
        {[
          { 
            label: "Queue", 
            value: `${engineStatus.queueDepth} tracks`, 
            icon: "📚",
            gradient: "from-emerald-400 to-teal-400",
            bgGradient: "from-emerald-500/20 to-teal-500/20",
            borderColor: "emerald-400/30"
          },
          { 
            label: "Buffer", 
            value: `${engineStatus.activeBufferMinutes || 0} min`, 
            icon: "⏱️",
            gradient: "from-amber-400 to-orange-400", 
            bgGradient: "from-amber-500/20 to-orange-500/20",
            borderColor: "amber-400/30"
          },
          { 
            label: "Pipeline", 
            value: `${engineStatus.pipelineHours || 0} hrs`, 
            icon: "🔄",
            gradient: "from-cyan-400 to-blue-400",
            bgGradient: "from-cyan-500/20 to-blue-500/20", 
            borderColor: "cyan-400/30"
          }
        ].map((item, index) => (
          <motion.div
            key={item.label}
            className={`relative p-4 rounded-2xl border`}
            style={{
              background: `linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)`,
              backdropFilter: 'blur(20px)',
              borderColor: `rgba(${item.borderColor.includes('emerald') ? '52, 211, 153' : item.borderColor.includes('amber') ? '251, 191, 36' : '34, 211, 238'}, 0.3)`
            }}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
            whileHover={{ 
              scale: 1.05,
              y: -5,
              boxShadow: `0 20px 40px rgba(${item.borderColor.includes('emerald') ? '52, 211, 153' : item.borderColor.includes('amber') ? '251, 191, 36' : '34, 211, 238'}, 0.2)`
            }}
          >
            {/* Animated background */}
            <motion.div
              className="absolute inset-0 rounded-2xl opacity-50"
              style={{
                background: `linear-gradient(135deg, ${item.bgGradient.replace('from-', 'rgba(').replace(' to-', ', 0.1) 0%, rgba(').replace('/20', ', 0.05)')} 100%)`
              }}
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            
            <div className="relative z-10 text-center">
              <motion.div 
                className="text-lg mb-2"
                animate={{
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                {item.icon}
              </motion.div>
              <div className={`text-xs font-semibold bg-gradient-to-r ${item.gradient} bg-clip-text text-transparent uppercase tracking-wider`}>
                {item.label}
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {item.value}
              </div>
            </div>
            
            {/* Subtle pulse effect */}
            <motion.div
              className="absolute inset-0 rounded-2xl"
              style={{
                background: `radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)`
              }}
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0, 0.3, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeOut",
                delay: index * 0.3,
              }}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Advanced Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
      >
        <ProgressiveDisclosure
          title="Advanced"
          icon="⚙️"
          badge={engineStatus.provider}
        >
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <TrackStatusPill
                label="Provider"
                value={engineStatus.provider || 'None'}
                icon="🎵"
              />
              <TrackStatusPill
                label="Uptime"
                value={`${Math.floor((engineStatus.uptimeSeconds || 0) / 60)} min`}
                icon="⏰"
              />
            </div>

            {engineStatus.currentTrack && (
              <div className="p-3 rounded-xl bg-atmos-surface border border-atmos-border">
                <div className="text-xs text-atmos-text-muted mb-1">Current Track</div>
                <div className="text-sm text-atmos-text font-medium">
                  {engineStatus.currentTrack.prompt || 'Generated Track'}
                </div>
                <div className="text-xs text-atmos-text-muted mt-1">
                  Duration: {engineStatus.currentTrack.durationSec || 0}s
                </div>
              </div>
            )}

            {engineStatus.lastError && (
              <div className="p-3 rounded-xl bg-atmos-error/10 border border-atmos-error/30">
                <div className="text-xs text-atmos-error font-medium mb-1">Error</div>
                <div className="text-xs text-atmos-error/80">
                  {engineStatus.lastError}
                </div>
              </div>
            )}
          </div>
        </ProgressiveDisclosure>
      </motion.div>
    </div>
  );
};