"use client";
import { useDarkMode } from "../context/DarkModeContext";
import { motion } from "framer-motion";
import apiClient from "./apiClient";
import { useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { useRouter } from "next/navigation";

export default function ToggleThemeButton() {
  const { isDark, toggleDarkMode } = useDarkMode();
  const { user } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const updateUserSettings = async (user_id, dark_mode) => {
    try {
      const res = await apiClient.post("/updateUserSettings", {
        command: "updateUserSettings",
        user_id,
        dark_mode: {
          web: dark_mode
        }
      });

      if (res.data.status === "success") {

        const updatedUser = {
          ...user, dark_mode: {
            ios: user.dark_mode?.ios || false,
            android: user.dark_mode?.android || false,
            web: dark_mode
          }
        };

        // const updatedUser = { ...user, dark_mode : {web : dark_mode} };
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error("Error updating user settings", error);
    }
  };

  useEffect(() => {
    if (!user) return;
    const user_id = user.user_id || user.company_id;
    if (!user_id) return;
    updateUserSettings(user_id, isDark);
  }, [isDark]);

  return (
    <div className="scale-[0.8] origin-top-left">
      <div
        onClick={toggleDarkMode}
        className={`relative w-20 h-10 rounded-full cursor-pointer flex items-center px-1 transition-colors duration-300 ${isDark ? "bg-bme_blue" : "bg-bme_blue"
          }`}
      >
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center absolute top-1"
          style={{
            left: isDark ? "calc(100% - 2.5rem)" : "0.25rem",
          }}
        >
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{ opacity: 0, rotate: -90 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, rotate: 90 }}
            transition={{ duration: 0.3 }}
            className="text-2xl"
          >
            {isDark ? "🌙" : "☀️"}
          </motion.span>
        </motion.div>
      </div>
    </div>
  );
}