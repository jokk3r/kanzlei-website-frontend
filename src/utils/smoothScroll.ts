export type EasingFunction = (t: number) => number;

export type ScrollTarget =
  | { type: 'element'; element: Element }
  | { type: 'id'; id: string }
  | { type: 'selector'; selector: string }
  | { type: 'y'; y: number };

export type AnimateOptions = {
  duration?: number;
  easing?: EasingFunction;
};

export type ComputeTargetOptions = {
  headerSelector?: string;
  headerOffset?: number;
  container?: Element | Window;
};

export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export const easeInOutCubic: EasingFunction = (t: number): number => {
  if (t < 0.5) {
    return 4 * t * t * t;
  } else {
    return 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
};

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function temporarilyDisableNativeSmoothScroll(): () => void {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  return () => {
    root.style.scrollBehavior = previous;
  };
}

export function getNearestScrollableAncestor(element: Element | null): Element | Window {
  if (!element) {
    return typeof window !== 'undefined' ? window : ({} as Window);
  }
  let node: Element | null = element;
  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    const isScrollable = overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay';
    const canScroll = isScrollable && node.scrollHeight > node.clientHeight;
    if (canScroll) {
      return node;
    }
    node = node.parentElement;
  }
  return window;
}

export function getScrollTop(target: Element | Window): number {
  if (target === window) {
    return window.pageYOffset || document.documentElement.scrollTop || 0;
  }
  const el = target as Element;
  return el.scrollTop;
}

export function setScrollTop(target: Element | Window, value: number): void {
  if (target === window) {
    window.scrollTo(0, value);
  } else {
    (target as Element).scrollTop = value;
  }
}

export function getMaxScroll(target: Element | Window): number {
  if (target === window) {
    const scrollingElement = document.scrollingElement || document.documentElement || document.body;
    const docHeight = scrollingElement.scrollHeight;
    const viewport = window.innerHeight;
    return Math.max(0, docHeight - viewport);
  } else {
    const el = target as Element;
    return Math.max(0, el.scrollHeight - el.clientHeight);
  }
}

export function resolveElement(target: ScrollTarget): Element | null {
  if (target.type === 'element') {
    return target.element;
  }
  if (target.type === 'id') {
    return document.getElementById(target.id);
  }
  if (target.type === 'selector') {
    return document.querySelector(target.selector);
  }
  return null;
}

export function computeTargetY(
  input: ScrollTarget,
  options: ComputeTargetOptions = {},
): { scroller: Element | Window; y: number } | null {
  const headerHeightBySelector = (() => {
    if (options.headerSelector) {
      const header = document.querySelector(options.headerSelector);
      if (header) {
        const rect = header.getBoundingClientRect();
        return Math.ceil(rect.height);
      }
    }
    return 0;
  })();

  const headerOffset =
    typeof options.headerOffset === 'number' ? options.headerOffset : headerHeightBySelector;

  if (input.type === 'y') {
    const scroller = options.container || window;
    const maxScroll = getMaxScroll(scroller);
    const y = clamp(input.y - headerOffset, 0, maxScroll);
    return { scroller, y };
  }

  const element = resolveElement(input);
  if (!element) {
    return null;
  }

  const scroller = options.container || getNearestScrollableAncestor(element);

  const rect = element.getBoundingClientRect();

  if (scroller === window) {
    const currentY = getScrollTop(window);
    const y = clamp(Math.round(currentY + rect.top - headerOffset), 0, getMaxScroll(window));
    return { scroller, y };
  } else {
    const container = scroller as Element;
    const containerRect = container.getBoundingClientRect();
    const offsetWithin = rect.top - containerRect.top;
    const y = clamp(
      Math.round(container.scrollTop + offsetWithin - headerOffset),
      0,
      getMaxScroll(container),
    );
    return { scroller, y };
  }
}

export function animateScrollTo(
  scroller: Element | Window,
  y: number,
  options: AnimateOptions = {},
): Promise<void> {
  const duration = typeof options.duration === 'number' ? options.duration : 800;
  const easing = typeof options.easing === 'function' ? options.easing : easeInOutCubic;

  if (prefersReducedMotion() || duration <= 0) {
    setScrollTop(scroller, y);
    return Promise.resolve();
  }

  const restore = temporarilyDisableNativeSmoothScroll();
  return new Promise<void>((resolve) => {
    const startY = getScrollTop(scroller);
    const delta = y - startY;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = clamp(elapsed / duration, 0, 1);
      const eased = easing(progress);
      const current = startY + delta * eased;
      setScrollTop(scroller, current);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        restore();
        resolve();
      }
    };

    requestAnimationFrame(step);
  });
}

export async function smoothScrollTo(
  input: ScrollTarget,
  computeOptions: ComputeTargetOptions = {},
  animateOptions: AnimateOptions = {},
): Promise<void> {
  const computed = computeTargetY(input, computeOptions);
  if (!computed) {
    return;
  }
  await animateScrollTo(computed.scroller, computed.y, animateOptions);
}
