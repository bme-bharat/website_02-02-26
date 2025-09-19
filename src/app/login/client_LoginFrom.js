'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import apiClient from '../utils/apiClient';
import LoaderButton from '../components/LoaderButton';
import { CustomToastContainer } from '../components/CustomToastContainer';

const LoginForm = () => {
    const router = useRouter();
    const [phoneNumber, setPhoneNumber] = useState('');
    const [countryCode, setCountryCode] = useState('+91');
    const [loading, setLoading] = useState(false);

    const inputRef = useRef(null);

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    })

    useEffect(() => {
        if (!countryCode) {
            fetch('https://ipapi.co/json/')
                .then((response) => response.json())
                .then((data) => setCountryCode(data.country_code))
                .catch((error) => console.error('Error fetching country code:', error));
        }
    }, [countryCode]);

    const validatePhoneNumber = (number) => /^[0-9]{10}$/.test(number);

    const validateEmail = (email) => {
        if (!email || typeof email !== 'string') return false;

        const trimmedEmail = email.trim();

        // Basic regex
        const basicRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!basicRegex.test(trimmedEmail)) return false;

        // Disallow consecutive dots
        if (trimmedEmail.includes('..')) return false;

        const [localPart, domainPart] = trimmedEmail.split('@');

        // Disallow leading/trailing dot in local or domain
        if (
            localPart.startsWith('.') || localPart.endsWith('.') ||
            domainPart.startsWith('.') || domainPart.endsWith('.')
        ) return false;

        return true;
    };


    const sendOTPHandle = async (event) => {
        event.preventDefault();

        const isPhone = validatePhoneNumber(phoneNumber);
        const isEmail = validateEmail(phoneNumber);
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;



        if (isPhone || isEmail) {
            setLoading(true);
            try {
                if (isPhone) {
                    const res = await apiClient.post('/loginUser', {
                        command: 'loginUser',
                        user_phone_number: fullPhoneNumber,
                    });

                    if (res.data?.status === 'success') {
                        const userId = res.data.login_user_details?.user_id;
                        const otpRes = await apiClient.post('/sendVerifyOtpMsg91', {
                            command: 'sendVerifyOtpMsg91',
                            user_phone_number: fullPhoneNumber,
                        });

                        if (otpRes.data?.type === 'success') {
                            router.push(
                                `/login-verify/?userId=${encodeURIComponent(userId)}&fullPhoneNumber=${encodeURIComponent(fullPhoneNumber)}&loginType=Phone`
                            );
                        }
                    } else {
                        toast.error("Oops! You don't have an account. Please register");
                    }
                } else if (isEmail) {
                    const res = await apiClient.post('/loginUser', {
                        command: 'loginUser',
                        email: phoneNumber,
                    });

                    if (res.data?.status === 'success') {
                        const userId = res.data.login_user_details?.user_id;
                        const otpRes = await apiClient.post('/sendEmailOtp', {
                            command: 'sendEmailOtp',
                            email: phoneNumber,
                        });
                        if (otpRes.data?.status === 'success') {
                            router.push(
                                `/login-verify/?userId=${encodeURIComponent(userId)}&userEmail=${encodeURIComponent(phoneNumber)}&loginType=Email`
                            );
                        }
                    } else {
                        toast.error(res.data?.errorMessage || "Oops! You don't have an account. Please register");
                    }
                }
            } catch (error) {
                console.error(error);
                toast.error('Something went wrong. Please try again.');
            }
            finally {
                setLoading(false);
            }
        } else {
            toast.error('Please enter a valid email or phone number.');
        }
    };

    const registerHandle = () => {
        router.push('/profile-type');
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative">
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(/assets/images/login_bg.png)` }}
            />
            <div className="relative w-[85%] lg:right-[-30%] bg-bme_white shadow-xl rounded-3xl p-8 max-w-lg max-h-screen h-[80%] sm:w-[370px] z-10 mx-4 transition-transform transform hover:scale-[1.015] hover:drop-shadow-2xl">
                <img
                    src="/assets/images/logo-removebg-preview.png"
                    alt="Logo"
                    onContextMenu={(e) => e.preventDefault()}
                    className="mx-auto mb-2 h-[100px] sm:h-[170px]"
                />
                <h1 className="text-2xl custom-h1 text-center mb-4">Sign-in</h1>
                <form onSubmit={sendOTPHandle} className="space-y-6">
                    <div className="flex items-center justify-center space-x-2">
                   <input
  type="text"
  id="phoneNumber"
  value={phoneNumber}
  
  ref={inputRef}
  onChange={(e) => {
    let value = e.target.value;

    // If it's only digits, restrict max length to 10
    if (/^\d*$/.test(value)) {
      if (value.length <= 10) {
        setPhoneNumber(value);
      }
    } else {
      // For email, no length restriction
      setPhoneNumber(value);
    }
  }}
  placeholder="Enter email or 10-digit phone number"
  required
    autoComplete="off"
  className="block w-full rounded-lg px-3 sm:px-6 py-3 border border-gray-300 
             bg-transparent shadow-sm focus:outline-none focus:ring-indigo-500 
             focus:border-indigo-500"
/>

                    </div>

                    <div className="flex justify-center items-center">
                        <button type="submit" className="custom-btn" disabled={loading}>
                            {loading ? (
                                <div className="flex justify-center items-center">
                                    <LoaderButton />
                                    Sending OTP...
                                </div>
                            ) : (
                                <>Send OTP</>
                            )}
                        </button>
                    </div>

                    <p className="text-text_grey text-center">
                        Not registered?{' '}
                        <span
                            className="text-indigo-600 hover:underline cursor-pointer"
                            onClick={registerHandle}
                        >
                            Register here
                        </span>
                    </p>

                    <p className="text-text_grey text-center flex gap-2 mt-10 mx-auto items-center justify-center">
                        <span
                            className="text-indigo-600 hover:underline cursor-pointer text-sm"
                            onClick={() => router.push('/termsandconditions')}
                        >
                            Terms and conditions
                        </span>
                        <span className="text-indigo-600">|</span>
                        <span
                            className="text-indigo-600 hover:underline cursor-pointer text-sm"
                            onClick={() => router.push('/privacypolicy')}
                        >
                            Privacy policy
                        </span>
                    </p>
                </form>
            </div>

            <CustomToastContainer />
        </div>
    );
};

export default LoginForm;
