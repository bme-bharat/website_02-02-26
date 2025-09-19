'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const RouteHistoryContext = createContext();

export const RouteHistoryProvider = ({ children }) => {
  const [history, setHistory] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const handleRouteChange = (url) => {
      setHistory((prev) => [...prev, url]);
    };

    router.events?.on('routeChangeComplete', handleRouteChange);

    return () => {
      router.events?.off('routeChangeComplete', handleRouteChange);
    };
  }, [router]);

  const goBack = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop();
      setHistory(newHistory);
      router.push(newHistory[newHistory.length - 1]);
    } else {
      console.warn('No previous routes in history.');
    }
  };

  return (
    <RouteHistoryContext.Provider value={{ history, goBack }}>
      {children}
    </RouteHistoryContext.Provider>
  );
};

export const useRouteHistory = () => useContext(RouteHistoryContext);
