"use client";
import { createContext, useState, useEffect } from 'react';
import Loader from '../components/Loader';
import { useRouter } from 'next/navigation';
import LogoutLoader from '../components/LogoutLoader';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();

  const [profileUpdated, setProfileUpdated] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState("");

  // Load user
  useEffect(() => {
    const storedUser = localStorage.getItem('user');

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    setLoading(false);
  }, []);

  // 🔥 Logout sync across tabs
  useEffect(() => {
    const syncLogout = (event) => {
      if (event.key === "logout-event") {
        localStorage.removeItem('user');
        localStorage.removeItem('session_id');
        setUser(null);

        window.location.href = "/";
      }
    };

    window.addEventListener("storage", syncLogout);

    return () => {
      window.removeEventListener("storage", syncLogout);
    };
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setIsLoggingOut(true);

    localStorage.removeItem('user');
    localStorage.removeItem('session_id');
    localStorage.removeItem("redirectUrl");

    setUser(null);

    window.location.href = "/";
  };

  // ✅ returns AFTER hooks
  if (loading) return <Loader />;
  if (isLoggingOut) return <LogoutLoader />;

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      login,
      logout,
      loading,
      profileUpdated,
      setProfileUpdated,
      productSearchQuery,
      setProductSearchQuery,
      isLoggingOut
    }}>
      {children}
    </AuthContext.Provider>
  );
};
