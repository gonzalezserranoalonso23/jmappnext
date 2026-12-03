'use client';

import { useEffect, useRef, useState } from 'react';

type UseIntersectionObserverOptions = IntersectionObserverInit & {
  freezeOnceVisible?: boolean;
};

/** Observes an element and reports when it enters the viewport. */
export function useIntersectionObserver<T extends Element = Element>({
  threshold = 0,
  root = null,
  rootMargin = '0px',
  freezeOnceVisible = false,
}: UseIntersectionObserverOptions = {}) {
  const elementRef = useRef<T | null>(null);
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || (freezeOnceVisible && isIntersecting)) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsIntersecting(entry?.isIntersecting ?? false),
      { threshold, root, rootMargin },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [freezeOnceVisible, isIntersecting, root, rootMargin, threshold]);

  return { elementRef, isIntersecting };
}
