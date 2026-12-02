import { useState, useEffect, useCallback, useRef } from 'react';

export function useTracePlayback<T>(frames: T[], baseIntervalMs = 550, enabled = true) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const autoPlayNextRef = useRef(false);

  const maxIdx = Math.max(0, frames.length - 1);

  useEffect(() => {
    setStepIndex(0);
    if (autoPlayNextRef.current && enabled && frames.length > 1) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
    autoPlayNextRef.current = false;
  }, [frames, enabled]);

  useEffect(() => {
    if (!enabled) {
      setIsPlaying(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !isPlaying || frames.length <= 1) return;
    const delay = Math.max(80, Math.round(baseIntervalMs / speed));
    const timer = window.setInterval(() => {
      setStepIndex(prev => {
        if (prev >= maxIdx) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delay);
    return () => window.clearInterval(timer);
  }, [enabled, isPlaying, speed, maxIdx, frames.length, baseIntervalMs]);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(prev => Math.min(maxIdx, prev + 1));
  }, [maxIdx]);

  const stepBack = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(prev => Math.max(0, prev - 1));
  }, []);

  const togglePlay = useCallback(() => {
    if (!enabled || frames.length <= 1) return;
    setStepIndex(prev => (prev >= maxIdx ? 0 : prev));
    setIsPlaying(prev => !prev);
  }, [enabled, frames.length, maxIdx]);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const scrub = useCallback(
    (idx: number) => {
      setIsPlaying(false);
      setStepIndex(Math.max(0, Math.min(maxIdx, idx)));
    },
    [maxIdx]
  );

  const triggerAutoPlay = useCallback(() => {
    autoPlayNextRef.current = true;
    setStepIndex(0);
    if (enabled && frames.length > 1) {
      setIsPlaying(true);
    }
  }, [enabled, frames.length]);

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[aria-modal="true"]')) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepForward();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBack();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        reset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, togglePlay, stepForward, stepBack, reset]);

  return {
    stepIndex,
    currentFrame: frames[Math.min(stepIndex, maxIdx)],
    totalSteps: frames.length,
    isPlaying,
    speed,
    setSpeed,
    stepForward,
    stepBack,
    togglePlay,
    reset,
    scrub,
    triggerAutoPlay,
    playToEnd: () => {
      if (enabled && frames.length > 1) setIsPlaying(true);
    },
  };
}
