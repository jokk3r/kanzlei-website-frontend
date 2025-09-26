import { useMemo, useRef } from 'react';
import {
  type AnimateOptions,
  type ComputeTargetOptions,
  type ScrollTarget,
  smoothScrollTo,
} from '../utils/smoothScroll';

export type UseSmoothScrollOptions = {
  headerSelector?: string;
  headerOffset?: number;
  container?: Element | Window;
  duration?: number;
  easing?: (t: number) => number;
};

export function useSmoothScroll(options: UseSmoothScrollOptions = {}) {
  const optsRef = useRef<UseSmoothScrollOptions>(options);
  optsRef.current = options;

  const api = useMemo(() => {
    const scrollTo = async (target: ScrollTarget, extra?: Partial<UseSmoothScrollOptions>) => {
      const computeOptions: ComputeTargetOptions = {
        headerSelector: extra?.headerSelector ?? optsRef.current.headerSelector,
        headerOffset: extra?.headerOffset ?? optsRef.current.headerOffset,
        container: extra?.container ?? optsRef.current.container,
      };
      const animateOptions: AnimateOptions = {
        duration: typeof extra?.duration === 'number' ? extra.duration : optsRef.current.duration,
        easing: extra?.easing ?? optsRef.current.easing,
      };
      await smoothScrollTo(target, computeOptions, animateOptions);
    };

    const scrollToId = async (id: string, extra?: Partial<UseSmoothScrollOptions>) => {
      await scrollTo({ type: 'id', id }, extra);
    };

    const scrollToSelector = async (selector: string, extra?: Partial<UseSmoothScrollOptions>) => {
      await scrollTo({ type: 'selector', selector }, extra);
    };

    const scrollToElement = async (element: Element, extra?: Partial<UseSmoothScrollOptions>) => {
      await scrollTo({ type: 'element', element }, extra);
    };

    const scrollToY = async (y: number, extra?: Partial<UseSmoothScrollOptions>) => {
      await scrollTo({ type: 'y', y }, extra);
    };

    const onHashLinkClick = async (
      e: React.MouseEvent<HTMLElement, MouseEvent> | MouseEvent,
      hash: string,
    ) => {
      if (!hash.startsWith('#')) {
        return;
      }
      e.preventDefault();
      const id = hash.slice(1);
      await scrollToId(id);
    };

    return {
      scrollTo,
      scrollToId,
      scrollToSelector,
      scrollToElement,
      scrollToY,
      onHashLinkClick,
    };
  }, []);

  return api;
}
