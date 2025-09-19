"use client";
import React, { createContext, useEffect, useState } from "react";

export const NetworkContext = createContext({
  isOnline: true,
  isSlow: false,
});

const testImageUrl = "https://upload.wikimedia.org/wikipedia/commons/3/3f/Transparent.gif";


const NetworkStatusProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [isSlow, setIsSlow] = useState(false);

  const checkSpeed = async () => {
    const start = performance.now();
    try {
      const res = await fetch(`${testImageUrl}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Network error");

      const duration = performance.now() - start;
      setIsSlow(duration > 1000); // if it takes more than 1s, consider slow
    } catch (err) {
      setIsSlow(true);
    }
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      checkSpeed();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setIsSlow(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    setIsOnline(navigator.onLine);
    if (navigator.onLine) checkSpeed();

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <NetworkContext.Provider value={{ isOnline, isSlow }}>
      {children}
    </NetworkContext.Provider>
  );
};

export default NetworkStatusProvider;
