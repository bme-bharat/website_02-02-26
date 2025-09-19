'use client'
import React, { useEffect, useRef, useState } from 'react';
import { CountryCodes } from '@/app/constants/Data';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import Loader from '../components/Loader';
import { CustomToastContainer } from '../components/CustomToastContainer';
import apiClient from '../utils/apiClient';
import LoaderButton from '../components/LoaderButton';

const EnterPhone = () => {
  const searchParams = useSearchParams()
  const selectedCategory = searchParams.get('selectedCategory')
  const selectedProfile = searchParams.get('selectedProfile')
  const userType = searchParams.get('userType')

  if (!selectedCategory || !selectedProfile || !userType) {
    return <><Loader /></>
  }
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [phoneVerify, setPhoneVerify] = useState(false);
  const [countryCode, setCountryCode] = useState('+91');
  const [selectedCountry, setSelectedCountry] = useState('IN');
  const [countryVerify, setCountryVerify] = useState(true);

  const inputRef = useRef(null); // ⬅️ reference to the input

  useEffect(() => {
    // Auto-focus the input field on page load
    if (inputRef.current) {
      inputRef.current.focus();
    }
  })

  const companyProfiles = [
    "Biomedical Engineering Company Manufacturer",
    "Dealer/Distributor",
    "Biomedical Engineering Company - Service Provider",
    "Healthcare Provider - Biomedical",
    "Academic Institution - Biomedical",
    "Regulatory Body",
    "Investor/Venture Capitalist",
    "Patient Advocate",
    "Healthcare IT Developer"
  ];
const handlePhone = (phoneVar) => {
  // Allow only digits, trim to max 10
  const value = phoneVar.replace(/\D/g, "").slice(0, 10);

  setPhone(value);
  setPhoneVerify(/^[1-9]\d{9}$/.test(value));
};

  const sendOTPHandle = () => {
    setLoading(true);
    const fullPhoneNumber = `${countryCode}${phone}`;

    if (!phoneVerify || !countryVerify) {
      toast.error("Please enter a valid phone number");
      setLoading(false);
      return;
    }

    apiClient.post('/loginUser', {
      command: "loginUser",
      user_phone_number: fullPhoneNumber,
    })
      .then((res) => {
        if (res.data.status === 'success') {
          toast.error("This phone number is already registered. Please enter a different phone number.");
        } else {
          apiClient.post('/sendVerifyOtpMsg91', {
            command: 'sendVerifyOtpMsg91',
            user_phone_number: fullPhoneNumber,
          })
            .then((res) => {
              if (res.status === 200) {
                router.push(`/verify-otp/?fullPhoneNumber=${encodeURIComponent(fullPhoneNumber)}&selectedProfile=${encodeURIComponent(selectedProfile)}&selectedCategory=${encodeURIComponent(selectedCategory)}&userType=${encodeURIComponent(userType)}`);
              } else {
                toast.error("Failed to send OTP. Please try again.");
              }
            })
            .catch(() => {
              toast.error("Failed to send OTP. Please try again.");
            });
        }
      })
      .catch(() => {
        toast.error("Network error. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const renderInstructionText = () => {
    if (selectedProfile && selectedCategory) {
      return companyProfiles.includes(selectedProfile) ? 'Enter your business phone number' : 'Enter your phone number';
    }
    return 'Enter phone number';
  };

  return (
    <div className="bg-bme_grey dark:bg-black min-h-screen flex items-center justify-center p-6">
      <CustomToastContainer />
      <div className="bg-bme_white shadow-md  rounded-2xl w-full max-w-md p-3 md:p-12">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold  mb-4">
            Welcome to <span className="text-2xl text-bme_blue">BME Bharat</span>..!
          </h1>
          <p className="text-lg font-semibold ">
            {renderInstructionText()}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <select
              id="countryCode"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="block text-center w-[45%] mr-3 py-3 border border-gray-300 bg-bme_white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              {CountryCodes.map((code, index) => (
                <option key={`${code.value}-${index}`} value={code.value}>
                  {code.label}({code.value})
                </option>
              ))}
            </select>

            <input
      type="text" // 👈 use text, not number
  inputMode="numeric" // 👈 mobile keyboard shows numbers
  autoComplete="off"
  placeholder="Enter number"
  maxLength={10} // now works because it's text
  ref={inputRef}
  className="border py-3 px-4 rounded-lg w-full bme-input"
  onChange={(e) => handlePhone(e.target.value)}
  value={phone} // 👈 controlled input
            />
          </div>

          {!countryVerify && selectedCountry !== 'Country' && (
            <p className="text-red-500 text-sm">
              Please select a valid country
            </p>
          )}
          {phone?.length > 0 && !phoneVerify && (
            <p className="text-red-500 text-sm">
              Phone number should start with 1-9 and be exactly 10 digits long
            </p>
          )}

          <div className="w-full flex justify-center items-center">
            <button type="submit" className=" custom-btn" onClick={sendOTPHandle} disabled={loading}>
              {loading ? (
                <div className='flex justify-center items-center'>
                  <LoaderButton />
                  Sending OTP
                </div>
              ) : (
                <>Send OTP</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

};

export default EnterPhone;