'use client'

import React, { useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { IoIosLogOut, IoIosWarning } from 'react-icons/io';
import { formatDate } from '@/app/utils/formatDate';
import { TrialContext } from '@/app/context/TrialContext';

const CompanyDashboardHelper = () => {
  const { trialVisible, setTrialVisible } = useContext(TrialContext)
  const router = useRouter();

  const { user, logout } = useContext(AuthContext)
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }


  const [subscriptionExpired, setSubscriptionExpired] = useState(false);
  const [accountDeleted, setAccountDeleted] = useState(false);

  const [sessionExpired, setSessionExpired] = useState(false);
  const [formattedDate, setFormattedDate] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false)


  useEffect(() => {
    if (sessionExpired) {
      const timer = setTimeout(() => {
        logout(); // Auto logout after 5 seconds
      }, 5000);

      return () => clearTimeout(timer); // cleanup
    }
  }, [sessionExpired, logout]);



    const getUserDetails = async () => {
      try {
        const response = await apiClient.post("/getCompanyDetails", {
          command: "getCompanyDetails",
          company_id: user?.company_id,
        });

        if (response.data.status !== "success") {
          console.log("status",response.data)
          console.log("data",response.data.status)
          logout()
          setAccountDeleted(true)
        }

        const subscriptionExpiresOn = response.data.status_message?.subscription_expires_on;
        setFormattedDate(subscriptionExpiresOn);
        const currentTime = Math.floor(Date.now() / 1000);


        if (subscriptionExpiresOn && subscriptionExpiresOn < currentTime) {
          setSubscriptionExpired(true);
        }
      } catch (error) {
        console.error('Error fetching user details from API:', error);

      }
    };
    const checkUserSession = async () => {
      const session_id =  localStorage.getItem("session_id")
      try {
        
        const response = await apiClient.post("/checkUserSession", {
          command: "checkUserSession",
          session_id: session_id
        })
        if (response?.data?.data?.isActive === false) {
          setTimeout(() => {
            setSessionExpired(true)
          }, 3000)
        }

      } catch (error) {
        console.error("Error while check user Session", error)
      }
    }

const timerRef = React.useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {  
      getUserDetails();
      checkUserSession();
    }, 5000); 
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }}
  }, []);



  const handleSubscribe = () => {
    router.push('/company-subscription');
    setSubscriptionExpired(false)
  };


  const handleLogout = () => {
    logout()
  };

  if (isLoggingOut) {
    return <LogoutLoader />
  }


  return (
    <>
      {trialVisible && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-bme_white p-6 rounded shadow-lg max-w-sm w-full text-center">
            <div className="font-bold text-lg">🎉 Enjoy Your 30-Day Free Trial! 🎉</div>
            <div className="mt-2">Experience all the premium features of our app at no cost for 30 days. Dive in and explore everything we have to offer.</div>
            <button
              onClick={() => {
                setTrialVisible(false)
                updateTrialStatus()
              }}
              className="mt-4 w-full custom-btn">
              OK
            </button>
          </div>
        </div>
      )}

      {subscriptionExpired && (
        <div className="fixed inset-0 flex items-center justify-center bg-red-600 bg-opacity-50 z-50">
          <div className="bg-bme_white p-4 rounded shadow-lg mx-3 md:mx-0">
            <h2 className="text-lg font-bold "><span className="text-red-600 text-lg font-bold">Attention:</span> Subscription Expired</h2>
            <p>Your subscription expired on: {formatDate(formattedDate)}.<br></br> Don’t miss out! Renew now to keep enjoying uninterrupted service.</p>

            <div className="mt-2 flex ">
              <button
                onClick={handleSubscribe}
                className="custom-btn mr-2"
              >
                Subscribe
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center custom-btn text-red-600 justify-center"
              >
                <IoIosLogOut className="mr-2" /> Signout
              </button>
            </div>
          </div>
        </div>
      )}

      {sessionExpired && (
        <div className="fixed inset-0 flex items-center justify-center bg-red-600 bg-opacity-50 z-50 transition-opacity duration-500 ease-in-out">
          <div className="bg-bme_white p-6 rounded-lg shadow-xl mx-3 md:mx-0 transform transition-all duration-300 ease-in-out scale-105 max-w-xs">
            <div className="flex items-center mb-4 justify-center">

              <h2 className="text-2xl font-semibold text-bme_blue text-center flex items-center justify-center"> <IoIosWarning style={{ fill: 'red' }} className='mr-3 w-7 h-7' /> Session Expired
              </h2>
            </div>

            <p className="text-text_grey mb-4 text-center">
              Your session has expired due to another login on a different device.
              Please log in again
            </p>

            <div className="flex justify-center gap-4 mt-4">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center  custom-btn border border-red-500 text-red-500 transition-all duration-300"
              >
                Okay
              </button>

            </div>
          </div>
        </div>
      )}

      {accountDeleted && (
        <div className="fixed inset-0 flex items-center justify-center bg-red-600 bg-opacity-50 z-50 transition-opacity duration-500 ease-in-out">
          <div className="bg-bme_white p-6 rounded-lg shadow-xl mx-3 md:mx-0 transform transition-all duration-300 ease-in-out scale-105 max-w-xs">
            <div className="flex items-center mb-4 justify-center">

              <h2 className="text-2xl font-semibold text-bme_blue text-center flex items-center justify-center"> <IoIosWarning style={{ fill: 'red' }} className='mr-3 w-7 h-7' /> Session Expired
              </h2>
            </div>

            <p className="text-text_grey mb-4 text-center">
              Your session has expired due to another login on a different device.
              Please log in again
            </p>

            <div className="flex justify-center gap-4 mt-4">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center  custom-btn border border-red-500 text-red-500 transition-all duration-300"
              >
                Okay
              </button>

            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default CompanyDashboardHelper