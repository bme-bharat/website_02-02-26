"use client";
import { createContext, useContext, useEffect, useState } from "react";

const DarkModeContext = createContext();

export const DarkModeProvider = ({ children }) => {
  // Initialize as null to distinguish between "not loaded" and "false"
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Read dark mode from user in localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user && typeof user?.dark_mode?.web === "boolean") {
        setIsDark(user?.dark_mode?.web);
      } else {
        setIsDark(false); // default if no preference set
      }
    } else {
      setIsDark(false); // default if no user
    }
  }, []);

  useEffect(() => {
    // Only apply dark mode class after we've determined the initial state
    if (isDark !== null) {
      if (isDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [isDark]);

  const toggleDarkMode = () => {
    setIsDark(prev => !prev);
  };

  return (
    <DarkModeContext.Provider value={{ isDark, toggleDarkMode }}>
      {children}
    </DarkModeContext.Provider>
  );
};

export const useDarkMode = () => useContext(DarkModeContext);