'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function ScrollRestoration() {
  const pathname = usePathname();

  useEffect(() => {
    // Restore scroll position
    const scrollPositions = JSON.parse(
      sessionStorage.getItem('scrollPositions') || '{}'
    );
    if (scrollPositions[pathname]) {
      window.scrollTo(0, scrollPositions[pathname]);
    }

    // Save scroll position when leaving
    const handleBeforeUnload = () => {
      const scrollPositions = JSON.parse(
        sessionStorage.getItem('scrollPositions') || '{}'
      );
      scrollPositions[pathname] = window.scrollY;
      sessionStorage.setItem('scrollPositions', JSON.stringify(scrollPositions));
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [pathname]);

  return null;
}