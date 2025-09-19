"use client";
import { NetworkContext } from "@/app/context/NetworkStatusProvider";
import React, { useContext } from "react";

const NetworkStatusBanner = () => {
  const { isOnline, isSlow } = useContext(NetworkContext);

  if (!isOnline) {
    return (
      <div className="bg-red-600 text-white text-center py-2">
        🔌 You are offline. Please check your connection.
      </div>
    );
  }

  if (isSlow) {
    return (
      <div className="bg-yellow-500 text-white text-center py-2">
        🐢 Your network seems slow. Some features may be delayed.
      </div>
    );
  }

  return null;
};

export default NetworkStatusBanner;
