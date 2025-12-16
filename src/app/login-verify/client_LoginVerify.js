"use client"

import React, { useState, useRef, useContext, useEffect } from 'react';
import { toast } from "react-toastify";
import apiClient from '../utils/apiClient';
import { AuthContext } from '../context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { TrialContext } from '../context/TrialContext';
import Loader from '../components/Loader';
import { CustomToastContainer } from '../components/CustomToastContainer';
import LoaderButton from '../components/LoaderButton';
import { FaEdit } from 'react-icons/fa';
import { CiEdit } from 'react-icons/ci';

const LoginVerifyOtp = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const userId = searchParams.get('userId');
  const fullPhoneNumber = searchParams.get('fullPhoneNumber');
  const userEmail = searchParams.get('userEmail');
  const loginType = searchParams.get('loginType');


  if (!userId) {
    return <div><Loader /></div>;
  }


  const { login } = useContext(AuthContext);
  const [otp, setOTP] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef([]);
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState(false);
  const [approve, setApprove] = useState(false);
  const [otpError, setOtpError] = useState(false);


  // State for timer
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    otpInputs.current[0].focus();

    // Start timer countdown
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleOTPChange = (index, value) => {
    if (/^[0-9a-zA-Z]$/.test(value) || value === '') {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOTP(newOtp);

      // Move focus to the next input if the value is valid
      if (value && index < otp.length - 1) {
        otpInputs.current[index + 1].focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && otp[index] === '') {
      // Move focus to the previous input if backspace is pressed and current is empty
      if (index > 0) {
        otpInputs.current[index - 1].focus();
      }
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      handleVerifyOTP();
    }
  };

  const handleAlertConfirm = () => {
    setAlertVisible(false);
    if (approve) {
      router.replace("/")
    }
    if (deleteAccount) {
      apiClient.post('/deleteAccount', {
        command: "deleteAccount",
        user_phone_number: fullPhoneNumber,
      }).then((res) => {
        if (res.data.status === 'success') {
          setAlertMessage(res.data.status_message);
        }
        setAlertVisible(true);
        router.replace('/login');
      }).catch((error) => {
        console.error("Error deleting account:", error);
      });
    }
  };
  
 useEffect(() => {
    const enteredOTP = otp.join('');
    // Check if all 6 digits are entered and are numeric
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !loading) {
      handleVerifyOTP();
    }
  }, [otp]); // This effect runs whenever the OTP changes
  const handleVerifyOTP = () => {
  const enteredOTP = otp.join('');

  if (enteredOTP.length !== 6 || !/^\d+$/.test(enteredOTP)) {
    toast.error("Please enter a valid 6-digit OTP");
    return;
  }

  setLoading(true);

  const clearOTPInputs = () => {
    // Turn all boxes red
    setOtpError(true);

    // Clear the OTP digits
    setOTP(['', '', '', '', '', '']);

    // Focus on first box
    setTimeout(() => {
      otpInputs.current[0]?.focus();
    }, 100);

    // Remove red after 2 seconds
    setTimeout(() => {
      setOtpError(false);
    }, 2000);
  };

  if (loginType === "Phone") {
    apiClient.post('/verifyOtpMsg91', {
      command: 'verifyOtpMsg91',
      otp: enteredOTP,
      user_phone_number: fullPhoneNumber,
    })
      .then((res) => {
        setLoading(false);

        if (res.data.type === "success") {
          handleUserDetailsFetch();
        } else {
          toast.error('The entered OTP does not match');
          clearOTPInputs();   
        }
      })
      .catch(() => {
        setLoading(false);
        toast.error("You don't have an internet connection");
      });

  } else {
    apiClient.post('/verifyEmailOtp', {
      command: 'verifyEmailOtp',
      otp: enteredOTP,
      email: userEmail,
    })
      .then((res) => {
        setLoading(false);

        if (res.data.status === "success") {
          handleUserDetailsFetch();
        } else {
          toast.error('The entered OTP does not match');
          clearOTPInputs();   
        }
      })
      .catch(() => {
        setLoading(false);
        toast.error("You don't have an internet connection");
      });
  }
};


  const getDeviceInfo = () => {
    const userAgent = navigator.userAgent;

    // Detect operating system
    const isWindows = /Windows/.test(userAgent);
    const isMac = /Macintosh/.test(userAgent);
    const isLinux = /Linux/.test(userAgent);
    const isAndroid = /Android/.test(userAgent);
    const isIOS = /iPhone|iPad|iPod/.test(userAgent);

    let os = 'Unknown OS';
    if (isWindows) os = 'Windows';
    else if (isMac) os = 'MacOS';
    else if (isLinux) os = 'Linux';
    else if (isAndroid) os = 'Android';
    else if (isIOS) os = 'iOS';

    // Detect browser
    const isChrome = /Chrome/.test(userAgent) && !/Edge/.test(userAgent);
    const isFirefox = /Firefox/.test(userAgent);
    const isSafari = /Safari/.test(userAgent) && !isChrome;
    const isEdge = /Edg/.test(userAgent);

    let browser = 'Unknown Browser';
    if (isChrome) browser = 'Chrome';
    else if (isFirefox) browser = 'Firefox';
    else if (isSafari) browser = 'Safari';
    else if (isEdge) browser = 'Edge';

    return {
      os,
      deviceName: browser,
      userAgent,
    };
  };

  const createUserSession = async (user_id) => {
    const deviceInfo = getDeviceInfo();
    try {
      const res = await apiClient.post("/createUserSession", {
        command: "createUserSession",
        user_id: user_id,
        deviceInfo: deviceInfo
      })
      localStorage.setItem("session_id", res.data.data.session_id)
      if (res.data.status === "success") {
        localStorage.setItem("session_id", res.data.data.session_id)
      }

    } catch (error) {
      console.error("error while creating user session", error)
    }
  }

  const handleUserDetailsFetch = () => {
    apiClient.post('/getUserDetails', {
      command: "getUserDetails",
      user_id: userId,
    }).then(async (res) => {
      if (res.data.status_message.user_type === 'users') {
        toast.success('Successfully logged in');
        createUserSession(res.data.status_message.user_id)
        setTimeout(() => {
          login(res.data.status_message);
          router.replace('/user-dashboard');
        }, 100);
   

      } else if (res.data.status_message.user_type === 'company') {
        handleCompanyDetailsFetch();
      } else {
        handleAdminDetailsFetch(res);
      }
    });
  };

  const handleCompanyDetailsFetch = () => {
    apiClient.post('/getCompanyDetails', {
      command: "getCompanyDetails",
      company_id: userId,
    }).then(async (res) => {
      if (res.data.status === "success") {
        if (res.data.status_message.admin_approval === "Pending") {
          setAlertMessage("Please wait for admin approval");
          setApprove(true)
          setAlertVisible(true);
        } else if (res.data.status_message.admin_approval === "Approved") {
          toast.success('Successfully logged in');
          createUserSession(res.data.status_message.company_id)
          setTimeout(() => {
            login(res.data.status_message);
            router.replace('/company-dashboard');
           
          }, 100);
        } else if (res.data.status_message.admin_approval === "Rejected") {
          setLoading(false);
          setAlertMessage("Your company has been rejected. Press OK to Delete Account");
          setDeleteAccount(true);
          setAlertVisible(true);
        }
      }
    });
  };

  const handleAdminDetailsFetch = async (res) => {
    toast.success('Successfully logged in');
    // createUserSession(res.data.status_message.admin_id)
    setTimeout(() => {
      login(res.data.status_message);
      router.replace('/admin-dashboard');
    }, 100);
 
  };

  const resendHandle = async () => {
    try {
      if (loginType === "Phone") {
        const res = await apiClient.post("/resendOtpMsg91", {
          command: "resendOtpMsg91",
          user_phone_number: fullPhoneNumber,
        });

        toast.success("OTP resent successfully!");
        setTimer(30);
        setCanResend(false);
      } else {
        const res = await apiClient.post("/resendEmailOtp", {
          command: "resendEmailOtp",
          email: userEmail,
        });
        toast.success("OTP resent successfully!");
        setTimer(30);
        setCanResend(false);
      }
    } catch (error) {
      console.error("Error resending OTP:", error);
      toast.error("Failed to resend OTP. Please try again.");
    }
  };



  return (
    <div className="flex items-center justify-center min-h-screen">
      <CustomToastContainer />
      <div className="bg-bme_white shadow-md rounded-lg p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-center mb-4">Verify OTP</h2>
        <div className="text-center text-text_grey mb-4 flex  justify-center items-center gap-2">
          Enter the OTP sent to:<span className='flex justify-center items-center'> <strong>{fullPhoneNumber}</strong> <CiEdit className='w-4 h-4 hover:fill-bme_blue' onClick={() => router.back()} /></span>
        </div>
        <div className="flex justify-between mb-4">
          {otp.map((digit, index) => (
            <input
              key={index}
                autoComplete="off"
              className={`w-12 h-12 border rounded text-center text-xl focus:outline-none bme-input
                          ${otpError ? 'border-red-200 text-red-300' : 'focus:border-blue-500'}
                        `}

              placeholder="•"
              type="number"
              maxLength={1}
              onChange={(e) => handleOTPChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              value={digit}
              ref={(ref) => (otpInputs.current[index] = ref)}
            />
          ))}
        </div>
        <div className="flex justify-between mb-3">
          <div className=" text-text_grey">
            {canResend ? "You can resend OTP" : `Time Remaining ${timer}s`}
          </div>
          <button
            onClick={canResend ? resendHandle : undefined}
            className={` mb-3  text-blue-500 underline ${canResend ? '' : 'opacity-50 cursor-not-allowed'}`}
            disabled={!canResend}
          >
            Resend OTP
          </button>
        </div>
        <button type="submit" className="w-full custom-btn" onClick={() => [
          handleVerifyOTP()
        ]} disabled={loading}>
          {loading ? (
            <div className='flex justify-center items-center'>
              <LoaderButton />
              Verifying OTP
            </div>
          ) : (
            <>Verify OTP</>
          )}
        </button>

        {/* Alert dialog for alerts */}
        {alertVisible && (
          <div className="mt-4 p-4 shadow-md border border-gray-100 rounded flex flex-col justify-center items-center">
            <div className='text-center'>{alertMessage}</div>
            <button
              onClick={handleAlertConfirm}
              className="mt-2 custom-btn transition duration-200">
              OK
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default LoginVerifyOtp;