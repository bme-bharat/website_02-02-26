'use client'
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from './utils/apiClient';
import LastSeenTracker from './utils/LastSeenTracker';

const RedirectionLogic = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const user_id = user?.user_id ? user?.user_id : user?.company_id

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const logout = async () => {
    console.log("hitted logout:root")
    try {
      // await router.push("/");
      router.push("/", undefined, { shallow: true })
      setTimeout(() => {
        localStorage.removeItem('user');
        localStorage.removeItem('session_id');
        localStorage.removeItem("redirectUrl");
        setUser(null);
      }, 1000)
    } catch (error) {
      console.error("Navigation error:", error);
      router.push("/", undefined, { shallow: true })
    }
  };

  const handleLogout = async () => {
    logout()
  };

  useEffect(() => {
    if (!user || !user_id || user.user_type === 'BME_ADMIN') {
      return console.log('Admin:return')
    }
    const checkUserExist = async () => {
      try {
        const response = await apiClient.post('/getUserDetails', {
          command: 'getUserDetails',
          user_id: user_id
        });

        if (response.data && response.data.errorType === 'Error') {
          handleLogout()
        }

      } catch (error) {
        console.error('Error fetching user details:', error);
        handleLogout()
      }
    };
    const intervalId = setInterval(() => {
      if (user) {
        checkUserExist();
      }
    }, 5000);

    return () => {
      clearInterval(intervalId);
    };

  }, [user]);


  useEffect(() => {
    if (user) {

      const currentPath = window.location.pathname;
      const publicRoutes = [
        '/',
        '/login',
        '/profile-type'
      ];

      if (publicRoutes.some(route => currentPath === route)) {
        if (currentPath === '/' || currentPath === '/login' || currentPath === '/profile-type') {
          if (user.user_type === 'users') {
            router.push('/user-dashboard');
          } else if (user.user_type === 'company') {
            router.push('/company-dashboard');
          } else if (user.user_type === 'BME_ADMIN' || user.user_type === 'BME_EDITOR') {
            router.push('/admin-dashboard');
          }
        }
        return;
      }

      let newPath = currentPath;

      if (currentPath.match(/^\/user-dashboard/)) {
        if (user.user_type !== 'users') {
          newPath = currentPath.replace('/user-dashboard', '/company-dashboard');
        }
      }
      else if (currentPath.match(/^\/company-dashboard/)) {
        console.log("hitted company-dash:root")
        if (user.user_type !== 'company') {
          newPath = currentPath.replace('/company-dashboard', '/user-dashboard');
        }
      }
      else if (currentPath.match(/^\/admin-dashboard/)) {
        if (user.user_type !== 'BME_ADMIN' && user.user_type !== 'BME_EDITOR') {
          if (user.user_type === 'company') {
            newPath = currentPath.replace('/admin-dashboard', '/company-dashboard');
          } else {
            newPath = currentPath.replace('/admin-dashboard', '/user-dashboard');
          }
        }
      }

      if (newPath !== currentPath) {
        router.push(newPath);
      }
    }
  }, [user, router]);

  return user_id ? <LastSeenTracker user_id={user_id} /> : null;;
};

export default RedirectionLogic;
