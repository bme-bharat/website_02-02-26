"use client";
import { createContext, useState, useEffect } from 'react';
import Loader from '../components/Loader';
import { useRouter } from 'next/navigation';
import LogoutLoader from '../components/LogoutLoader';
import apiClient from '../utils/apiClient';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter()

  const [profileUpdated, setProfileUpdated] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    console.log("Stored User",storedUser)
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <div><Loader /></div>;
  }


  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };



  const logout = async () => {
    setIsLoggingOut(true)
    try {
      localStorage.removeItem('user');
      localStorage.removeItem('session_id');
      localStorage.removeItem("redirectUrl");
      setUser(null);
      router.push('/')
      // window.location.href = "https://bmebharat.com";

      setTimeout(()=>{
        setIsLoggingOut(false)
      },10000)
    } catch (error) {
      console.error("Navigation error:", error);
      // window.location.href = "https://bmebharat.com";
    }
  };

  if (isLoggingOut) {
    return <LogoutLoader />
  }

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading, profileUpdated, setProfileUpdated, productSearchQuery, setProductSearchQuery, isLoggingOut }}>
      {children}
    </AuthContext.Provider>
  );
};
