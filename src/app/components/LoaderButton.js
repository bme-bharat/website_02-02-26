import React, { useEffect, useState } from "react";
import { RingLoader } from "react-spinners";

function LoaderButton() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Detects dark mode based on the presence of 'dark' class on <html>
    const isDark = document.documentElement.classList.contains("dark");
    setIsDarkMode(isDark);
  }, []);

  return (
    <div className="flex items-center justify-center mr-2">
      <RingLoader
        visible={true}
        size={20}
        aria-label="ring-loading"
        wrapperClass="color-ring-wrapper"
        color={isDarkMode ? "#ffffff" : "#075cab"}
      />
    </div>
  );
}

export default LoaderButton;
