"use client";

import React, { useState, useRef, useContext, useEffect } from "react";
import { toast } from "react-toastify";
import apiClient from "../utils/apiClient";
import { AuthContext } from "../context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import Loader from "../components/Loader";
import { CustomToastContainer } from "../components/CustomToastContainer";
import LoaderButton from "../components/LoaderButton";
import { CiEdit } from "react-icons/ci";

const LoginVerifyOtp = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const userId = searchParams.get("userId");
  const fullPhoneNumber = searchParams.get("fullPhoneNumber");
  const userEmail = searchParams.get("userEmail");
  const loginType = searchParams.get("loginType");

  const { user, login } = useContext(AuthContext);

  // 🚫 BLOCK already logged-in users from opening OTP page
  useEffect(() => {
    if (user) {
      if (user?.user_type === "users") router.replace("/user-dashboard");
      else if (user?.user_type === "company") router.replace("/company-dashboard");
      else if (user?.user_type === "admin") router.replace("/admin-dashboard");
    }
  }, [user]);

  useEffect(() => {
  const session = localStorage.getItem("session_id");
    if (session) {
      // User already logged in → block OTP page
      router.replace("/user-dashboard"); 
    }
  }, []);

  if (!userId) return <Loader />;

  const [otp, setOTP] = useState(["", "", "", "", "", ""]);
  const otpInputs = useRef([]);

  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertVisible, setAlertVisible] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState(false);
  const [approve, setApprove] = useState(false);

  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    otpInputs.current[0]?.focus();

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
    if (/^[0-9]$/.test(value) || value === "") {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOTP(newOtp);

      if (value && index < otp.length - 1) {
        otpInputs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && otp[index] === "") {
      if (index > 0) otpInputs.current[index - 1]?.focus();
    }
    if (e.key === "Enter") {
      e.preventDefault();
      handleVerifyOTP();
    }
  };

  const handleAlertConfirm = () => {
    setAlertVisible(false);

    if (approve) {
      router.replace("/");
    }

    if (deleteAccount) {
      apiClient
        .post("/deleteAccount", {
          command: "deleteAccount",
          user_phone_number: fullPhoneNumber,
        })
        .then((res) => {
          if (res.data.status === "success") {
            setAlertMessage(res.data.status_message);
          }
          router.replace("/login");
        })
        .catch(() => {
          toast.error("Error deleting account");
        });
    }
  };

  // Auto verify OTP when all digits typed
  useEffect(() => {
    const enteredOTP = otp.join("");
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !loading) {
      handleVerifyOTP();
    }
  }, [otp]);

  const handleVerifyOTP = () => {
    const enteredOTP = otp.join("");
    if (enteredOTP.length !== 6) {
      toast.error("Enter a valid 6-digit OTP");
      return;
    }

    setLoading(true);

    const payload =
      loginType === "Phone"
        ? {
            command: "verifyOtpMsg91",
            otp: enteredOTP,
            user_phone_number: fullPhoneNumber,
          }
        : {
            command: "verifyEmailOtp",
            otp: enteredOTP,
            email: userEmail,
          };

    const apiUrl = loginType === "Phone" ? "/verifyOtpMsg91" : "/verifyEmailOtp";

    apiClient
      .post(apiUrl, payload)
      .then((res) => {
        setLoading(false);

        const success =
          loginType === "Phone"
            ? res.data.type === "success"
            : res.data.status === "success";

        if (success) handleUserDetailsFetch();
        else toast.error("Incorrect OTP");
      })
      .catch(() => {
        setLoading(false);
        toast.error("Internet connection error");
      });
  };

  const handleUserDetailsFetch = () => {
    apiClient
      .post("/getUserDetails", {
        command: "getUserDetails",
        user_id: userId,
      })
      .then(async (res) => {
        const usr = res.data.status_message;

        // USER
        if (usr.user_type === "users") {
          toast.success("Successfully logged in");
          login(usr);
          router.replace("/user-dashboard");
        }

        // COMPANY
        else if (usr.user_type === "company") {
          handleCompanyDetailsFetch();
        }

        // ADMIN
        else {
          toast.success("Successfully logged in");
          login(usr);
          router.replace("/admin-dashboard");
        }
      });
  };

  const handleCompanyDetailsFetch = () => {
    apiClient
      .post("/getCompanyDetails", {
        command: "getCompanyDetails",
        company_id: userId,
      })
      .then(async (res) => {
        const data = res.data.status_message;

        if (data.admin_approval === "Pending") {
          setAlertMessage("Please wait for admin approval");
          setApprove(true);
          setAlertVisible(true);
        } else if (data.admin_approval === "Approved") {
          toast.success("Successfully logged in");
          login(data);
          router.replace("/company-dashboard");
        } else if (data.admin_approval === "Rejected") {
          setAlertMessage("Your company has been rejected. Press OK to Delete Account");
          setDeleteAccount(true);
          setAlertVisible(true);
        }
      });
  };

  const resendHandle = async () => {
    try {
      const apiUrl = loginType === "Phone" ? "/resendOtpMsg91" : "/resendEmailOtp";

      const payload =
        loginType === "Phone"
          ? {
              command: "resendOtpMsg91",
              user_phone_number: fullPhoneNumber,
            }
          : {
              command: "resendEmailOtp",
              email: userEmail,
            };

      await apiClient.post(apiUrl, payload);

      toast.success("OTP resent successfully!");
      setTimer(30);
      setCanResend(false);
    } catch {
      toast.error("Failed to resend OTP");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <CustomToastContainer />
      <div className="bg-bme_white shadow-md rounded-lg p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-center mb-4">Verify OTP</h2>

        <div className="text-center text-text_grey mb-4 flex justify-center items-center gap-2">
          Enter the OTP sent to:
          <span className="flex items-center">
            <strong>{fullPhoneNumber}</strong>
            <CiEdit className="w-4 h-4 cursor-pointer" onClick={() => router.back()} />
          </span>
        </div>

        {/* OTP Inputs */}
        <div className="flex justify-between mb-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              autoComplete="off"
              className="w-12 h-12 border rounded text-center text-xl focus:outline-none"
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOTPChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              ref={(ref) => (otpInputs.current[index] = ref)}
            />
          ))}
        </div>

        <div className="flex justify-between mb-3">
          <div className="text-text_grey">
            {canResend ? "You can resend OTP" : `Time Remaining ${timer}s`}
          </div>
          <button
            onClick={canResend ? resendHandle : undefined}
            disabled={!canResend}
            className={`text-blue-500 underline ${
              canResend ? "" : "opacity-50 cursor-not-allowed"
            }`}
          >
            Resend OTP
          </button>
        </div>

        <button
          type="submit"
          className="w-full custom-btn"
          onClick={handleVerifyOTP}
          disabled={loading}
        >
          {loading ? (
            <div className="flex justify-center items-center">
              <LoaderButton /> Verifying OTP
            </div>
          ) : (
            "Verify OTP"
          )}
        </button>

        {alertVisible && (
          <div className="mt-4 p-4 shadow-md border rounded text-center">
            <div>{alertMessage}</div>
            <button
              onClick={handleAlertConfirm}
              className="mt-2 custom-btn"
            >
              OK
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginVerifyOtp;
