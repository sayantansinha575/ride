import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

export interface InfiniteSliderProps {
  children: React.ReactNode;
  gap?: number;
  speed?: number;
  speedOnHover?: number;
  direction?: 'horizontal' | 'vertical';
  reverse?: boolean;
  className?: string;
}

export const InfiniteSlider: React.FC<InfiniteSliderProps> = ({
  children,
  gap = 16,
  speed = 100,
  speedOnHover,
  direction = 'horizontal',
  reverse = false,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const halfRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<Animation | null>(null);
  const rateRafRef = useRef<number | null>(null);
  const lastSizeRef = useRef<number>(0);

  const smoothPlaybackRate = (targetRate: number) => {
    const anim = animRef.current;
    if (!anim) return;

    if (rateRafRef.current !== null) {
      cancelAnimationFrame(rateRafRef.current);
      rateRafRef.current = null;
    }

    const startRate = anim.playbackRate;
    const startTime = performance.now();
    const transitionMs = 220;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / transitionMs);
      const eased = 1 - Math.pow(1 - t, 3);
      anim.playbackRate = startRate + (targetRate - startRate) * eased;
      if (t < 1) {
        rateRafRef.current = requestAnimationFrame(step);
      } else {
        rateRafRef.current = null;
      }
    };

    rateRafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const track = trackRef.current;
    const half = halfRef.current;
    if (!track || !half) return;

    if (shouldReduceMotion || speed <= 0) {
      animRef.current?.cancel();
      animRef.current = null;
      lastSizeRef.current = 0;
      return;
    }

    const startOrUpdateAnimation = (force = false) => {
      const size =
        direction === 'horizontal' ? half.offsetWidth : half.offsetHeight;
      if (!size) return;

      if (!force && Math.abs(size - lastSizeRef.current) < 2 && animRef.current) {
        return;
      }

      const prevAnim = animRef.current;
      let progress = 0;
      if (prevAnim && prevAnim.effect) {
        const timing = prevAnim.effect.getComputedTiming();
        const prevDur = Number(timing.duration) || 0;
        const currTime = Number(prevAnim.currentTime) || 0;
        if (prevDur > 0) {
          progress = ((currTime % prevDur) + prevDur) % prevDur / prevDur;
        }
        prevAnim.cancel();
      }

      lastSizeRef.current = size;
      const durationMs = Math.max(1000, (size / speed) * 1000);

      const fromTransform =
        direction === 'horizontal'
          ? reverse
            ? 'translate3d(-50%, 0, 0)'
            : 'translate3d(0, 0, 0)'
          : reverse
            ? 'translate3d(0, -50%, 0)'
            : 'translate3d(0, 0, 0)';

      const toTransform =
        direction === 'horizontal'
          ? reverse
            ? 'translate3d(0, 0, 0)'
            : 'translate3d(-50%, 0, 0)'
          : reverse
            ? 'translate3d(0, 0, 0)'
            : 'translate3d(0, -50%, 0)';

      const anim = track.animate(
        [{ transform: fromTransform }, { transform: toTransform }],
        {
          duration: durationMs,
          iterations: Infinity,
          easing: 'linear',
        }
      );

      if (progress > 0) {
        anim.currentTime = progress * durationMs;
      }
      animRef.current = anim;
    };

    startOrUpdateAnimation(true);

    if (typeof ResizeObserver === 'undefined') {
      return () => {
        animRef.current?.cancel();
        animRef.current = null;
      };
    }

    const observer = new ResizeObserver(() => {
      startOrUpdateAnimation(false);
    });
    observer.observe(half);

    return () => {
      observer.disconnect();
      if (rateRafRef.current !== null) {
        cancelAnimationFrame(rateRafRef.current);
        rateRafRef.current = null;
      }
      animRef.current?.cancel();
      animRef.current = null;
      lastSizeRef.current = 0;
    };
  }, [speed, direction, reverse, gap, shouldReduceMotion]);

  const handleMouseEnter = () => {
    if (shouldReduceMotion || speedOnHover === undefined || speed <= 0) return;
    smoothPlaybackRate(Math.max(0, speedOnHover / speed));
  };

  const handleMouseLeave = () => {
    if (shouldReduceMotion || speedOnHover === undefined || speed <= 0) return;
    smoothPlaybackRate(1);
  };

  const gapClassesHorizontal: Record<number, string> = {
    4: 'gap-1 pr-1',
    8: 'gap-2 pr-2',
    12: 'gap-3 pr-3',
    16: 'gap-4 pr-4',
    20: 'gap-5 pr-5',
    24: 'gap-6 pr-6',
    28: 'gap-7 pr-7',
    32: 'gap-8 pr-8',
    36: 'gap-9 pr-9',
    40: 'gap-10 pr-10',
    44: 'gap-11 pr-11',
    48: 'gap-12 pr-12',
    56: 'gap-14 pr-14',
    64: 'gap-16 pr-16',
  };

  const gapClassesVertical: Record<number, string> = {
    4: 'gap-1 pb-1',
    8: 'gap-2 pb-2',
    12: 'gap-3 pb-3',
    16: 'gap-4 pb-4',
    20: 'gap-5 pb-5',
    24: 'gap-6 pb-6',
    28: 'gap-7 pb-7',
    32: 'gap-8 pb-8',
    36: 'gap-9 pb-9',
    40: 'gap-10 pb-10',
    44: 'gap-11 pb-11',
    48: 'gap-12 pb-12',
    56: 'gap-14 pb-14',
    64: 'gap-16 pb-16',
  };

  const spacingClass =
    direction === 'horizontal'
      ? (gapClassesHorizontal[gap] ?? 'gap-4 pr-4')
      : (gapClassesVertical[gap] ?? 'gap-4 pb-4');

  return (
    <div
      className={`overflow-hidden ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={trackRef}
        className={`flex w-max will-change-transform [backface-visibility:hidden] ${
          direction === 'vertical' ? 'flex-col' : 'flex-row items-center'
        }`}
      >
        <div
          ref={halfRef}
          className={`flex shrink-0 ${spacingClass} ${
            direction === 'vertical' ? 'flex-col' : 'flex-row items-center'
          }`}
        >
          {children}
        </div>
        {!shouldReduceMotion && (
          <div
            aria-hidden="true"
            className={`flex shrink-0 ${spacingClass} ${
              direction === 'vertical' ? 'flex-col' : 'flex-row items-center'
            }`}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  );
};
