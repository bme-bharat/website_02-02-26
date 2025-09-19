'use client'
import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'react-toastify';
import apiClient from '../utils/apiClient';
import { CustomToastContainer } from '../components/CustomToastContainer';
import { useRouter, useSearchParams } from 'next/navigation';
import Loader from '../components/Loader';
import LoaderButton from '../components/LoaderButton';

const VerifyOtp = () => {
    const router = useRouter();
    const searchParams = useSearchParams()
    const selectedCategory = searchParams.get('selectedCategory')
    const selectedProfile = searchParams.get('selectedProfile')
    const userType = searchParams.get('userType')
    const fullPhoneNumber = searchParams.get('fullPhoneNumber')


    if (!selectedCategory || !selectedProfile || !userType || !fullPhoneNumber) {
        return <><Loader /></>
    }
    const [otp, setOTP] = useState(['', '', '', '', '', '']);
    const otpInputs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');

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
  // New effect to auto-verify when OTP is complete
  useEffect(() => {
    const enteredOTP = otp.join('');
    // Check if all 6 digits are entered and are numeric
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !loading) {
      handleVerifyOTP();
    }
  }, [otp]); // This effect runs whenever the OTP changes

    const handleVerifyOTP = async () => {
        const enteredOTP = otp.join('');

        if (enteredOTP.length !== 6 || !/^\d+$/.test(enteredOTP)) {
            toast.error('Please enter a valid 6-digit OTP');
            return;
        }

        setLoading(true);
        try {
            const res = await apiClient.post('/verifyOtpMsg91', {
                command: 'verifyOtpMsg91',
                otp: enteredOTP,
                user_phone_number: fullPhoneNumber,
            });

            if (res.data.type === 'success') {
                router.push(
                    userType === 'company'
                        ? `/signup-company/?fullPhoneNumber=${encodeURIComponent(fullPhoneNumber)}&selectedProfile=${encodeURIComponent(selectedProfile)}&selectedCategory=${encodeURIComponent(selectedCategory)}&userType=${encodeURIComponent(userType)}`
                        : `/signup-user?fullPhoneNumber=${encodeURIComponent(fullPhoneNumber)}&selectedProfile=${encodeURIComponent(selectedProfile)}&selectedCategory=${encodeURIComponent(selectedCategory)}&userType=${encodeURIComponent(userType)}`
                );

            } else {
                setAlertMessage('The entered OTP does not match');
                setAlertVisible(true);
            }
        } catch (error) {
            setAlertMessage(`Error: ${error.message}`);
            setAlertVisible(true);
        } finally {
            setLoading(false);
        }
    };

    const resendHandle = async () => {
        try {
            const res = await apiClient.post("/resendOtpMsg91", {
                command: "resendOtpMsg91",
                user_phone_number: fullPhoneNumber,
            });

            toast.success("OTP resent successfully!");
            setTimer(30);
            setCanResend(false);
        } catch (error) {
            console.error("Error resending OTP:", error);
            toast.error("Failed to resend OTP. Please try again.");
        }
    };

    const handleAlertConfirm = () => {
        setAlertVisible(false);
    };

    return (
        <div className="flex items-center justify-center min-h-screen">
            <CustomToastContainer />
            <div className="bg-bme_white shadow-md rounded-lg p-8 max-w-md w-full">
                <h2 className="text-2xl font-bold text-center mb-4">Verify OTP</h2>
                <div className="text-center text-text_grey mb-4">
                    Enter the OTP sent to: <strong>{fullPhoneNumber}</strong>
                </div>
                <div className="flex justify-between mb-4">
                    {otp.map((digit, index) => (
                        <input
                            key={index}
                              autoComplete="off"
                            className="w-12 h-12 border rounded text-center text-xl focus:outline-none focus:border-blue-500 bme-input "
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
                <button type="submit" className="w-full custom-btn" onClick={() => {
                    handleVerifyOTP()
                }} disabled={loading}>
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

export default VerifyOtp;
