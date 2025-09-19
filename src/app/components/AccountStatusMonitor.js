import { useEffect, useState, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContext } from '../context/AuthContext'; 
import apiClient from '../utils/apiClient';

const AccountChecker = () => {
  const router = useRouter();
  const { user, setUser, logout } = useContext(AuthContext);
    useEffect(() => {
      if (!user || (Array.isArray(user) && user?.length === 0)) {
        router.push('/');
      }
    }, [user, router]);
  
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      return null;
    }
  
   
  const [userId, setUserId] = useState("");

  useEffect(() => {
    if (user) {
      if (user.user_type === "company") {
        setUserId(user.company_id);
      } else {
        setUserId(user.user_id);
      }
    }
  }, [user]);

  useEffect(() => {
    const checkAccountStatus = async () => {
      if (!userId) return; // Prevent calling API if userId is not set

      try {
        const response = await apiClient.post("/getUserDetails", {
          command: "getUserDetails",
          user_id: userId,
        });
        if (response.data.errorType === "Error") {
          logout()    
        }
      } catch (error) {
        console.error("Error checking account status:", error);
      }
    };

    // Call the checkAccountStatus function at regular intervals (e.g., every 5 seconds)
    const intervalId = setInterval(checkAccountStatus, 5000);

    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, [router, userId, setUser]);

  return null;
};

export default AccountChecker;
