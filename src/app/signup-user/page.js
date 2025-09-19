'use client'
import React, { useContext, useEffect, useRef, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { stateCityData } from '@/app/constants/Data';
import axios from 'axios';
import { useRouter, useSearchParams } from 'next/navigation';
import { TrialContext } from '../context/TrialContext';
import { AuthContext } from '../context/AuthContext';
import apiClient from '../utils/apiClient';
import LoaderButton from '../components/LoaderButton';
import Loader from '../components/Loader';
import { CustomToastContainer } from '../components/CustomToastContainer';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '../utils/cropImage';

const UserSignupScreen = () => {
  const router = useRouter();
  const [defaultDate, setDefaultDate] = useState('');
  const searchParams = useSearchParams()
  const selectedCategory = searchParams.get('selectedCategory')
  const selectedProfile = searchParams.get('selectedProfile')
  const userType = searchParams.get('userType')
  const fullPhoneNumber = searchParams.get('fullPhoneNumber')

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef([]);
  const [otpSent, setOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState('');

  const [error, setError] = useState({})

  if (!selectedCategory || !selectedProfile || !userType || !fullPhoneNumber) {
    return <><Loader /></>
  }
  const { setTrialVisible } = useContext(TrialContext);
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    collage: '',
    selectedState: '',
    selectedCity: '',
    gender: '',
    dateOfBirth: '',
    imageUri: '',
  });

  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [loading, setLoading] = useState(false);

  const states = Object.keys(stateCityData);
  const cities = formData.selectedState ? stateCityData[formData.selectedState] : [];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Add these new states for cropping
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);

  // Modify the handleImageSelection function
  const handleImageSelection = async (e) => {
    const file = e.target.files[0];

    if (!file) {
      toast.info("Please select a valid file.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }

    // if (file.size > 5 * 1024 * 1024) {
    //   toast.error("Image size must be less than 5 MB.");
    //   return;
    // }

    try {
      const imageUrl = URL.createObjectURL(file);
      setImageToCrop(imageUrl);
      setShowCropModal(true);
    } catch (error) {
      console.error("Image processing error:", error);
      toast.error("Failed to process the image.");
    }
  };

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const saveCroppedImage = async () => {
    try {
      const croppedImage = await getCroppedImg(
        imageToCrop,
        croppedAreaPixels
      );

      setFormData({ ...formData, imageUri: URL.createObjectURL(croppedImage) });
      setFile(croppedImage);
      setShowCropModal(false);
    } catch (e) {
      console.error('Could not crop the image', e);
      toast.error('Error cropping image');
    }
  };

  const handleImagePreviewClick = () => {
    document.getElementById('image-upload-input').click();
  };

  const handleRemoveImage = () => {
    setFormData({ ...formData, imageUri: null });
    setFile(null);
    setFileType('');
  };

  const handleUploadFile = async () => {
    setLoading(true);
    if (!file) {
      return setFile(null);
    }
    const fileSize = file.size
    const fileType = file.type
    try {
      const res = await apiClient.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        headers: {
          'Content-Type': fileType,
          'Content-Length': fileSize
        },
      });
      if (res.data.status === "success") {
        let url = res.data.url
        const uploadFile = await axios.put(url, file, {
          headers: {
            "Content-Type": fileType
          }
        })
        if (uploadFile.status === 200) {
          setFile(file)
          // setFileKey(res.data.fileKey)
          // toast.success('File uploaded successfuly')
          return res.data.fileKey
        }
      } else {

        toast.error(res.data.errorMessage)
      }
    } catch (error) {
      toast.error('An error occurred during file upload.');
      throw error;
    } finally {
      setLoading(false);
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

  // handle verify email

  const handleOTPChange = (index, value) => {
    if (/^[0-9a-zA-Z]$/.test(value) || value === '') {
      const newOtp = [...otp];
      newOtp[index] = value;

      setOtp(newOtp);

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
      handleVerifyOtp();
    }
  };

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return emailRegex.test(email);
  };

  const handleFirstName = (e) => {
    const firstName = e.target.value.trimStart();

    setFormData((prev) => ({ ...prev, firstName: firstName }));

    const regex = /^[A-Za-z]*$/;

    if (firstName === "") {
      error["firstName"] = "First name is required."
      return;
    } else if (!regex.test(firstName)) {
      error["firstName"] = "Input should contain only letters (no numbers or symbols)."
      return;
    } else if (firstName?.length < 3) {
      error["firstName"] = "First name must be at least 3 characters long."
      return;
    } else {
      error["firstName"] = '';
    }

  };

  const handleLastName = (e) => {
    const lastName = e.target.value.trim();

    setFormData((prev) => ({ ...prev, lastName: lastName }))

    const regex = /^[A-Za-z]*$/;

    if (!regex.test(lastName)) {
      error["lastName"] = "Input should contain only letters (no numbers or symbols)."
      return;
    } else {
      error["lastName"] = '';
    }

  };


  const handleSendOtp = async () => {
    setLoading(true)
    if (!formData.email.trim()) {
      toast.error('Please enter an email to send OTP.');
      setLoading(false)
      return;
    }

    if (!validateEmail(formData.email)) {
      toast.error('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    try {
      const response = await apiClient.post('/sendUpdateEmailOtp', {
        command: 'sendUpdateEmailOtp',
        email: formData.email,
             mode:"signup"
      });
      if (response.data.status === 'success') {
        setOtpSent(true);
        setIsOtpVerified(false)
        toast.success('OTP sent to your email.');
      } else {
        toast.error(response.data.errorMessage);
      }
    } catch (error) {
      toast.error('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false)
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true)
    const enteredOTP = otp.join('');
    if (!enteredOTP.trim()) {
      toast.error('Please enter the OTP.');
      setLoading(false)
      return;
    }
    try {
      const response = await apiClient.post('/verifyEmailOtp', {
        command: 'verifyEmailOtp',
        otp: enteredOTP,
        email: formData.email,
      });
      if (response.data.status === 'success') {
        setIsOtpVerified(true);
        setOtpSent(false)
        setVerifiedEmail(formData.email)
        setOtp(new Array(otp.length).fill(""));
        toast.success("Phone number verified successfully.");
      } else {
        toast.error(response.data.errorMessage);
      }
    } catch (error) {
      toast.error('OTP verification failed. Please try again.');
    } finally {
      setLoading(false)
    }
  };

  const createUserSession = async (user_id) => {
    const deviceInfo = getDeviceInfo();
    try {
      const res = await apiClient.post("/createUserSession", {
        command: "createUserSession",
        user_id: user_id,
        deviceInfo: deviceInfo
      })

      if (res.data.status === "success") {
        localStorage.setItem("session_id", res.data.data.session_id)
      }

    } catch (error) {
      console.error("error while creating user session", error)
    }
  }

  const formatDate = (dateString) => {
    // Assuming input date format is YYYY-MM-DD, you can format it like DD/MM/YYYY
    const dateObj = new Date(dateString);
    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    return `${day}/${month}/${year}`;
  };



  const handleSubmit = async (e) => {
    setLoading(true)
    e.preventDefault();

    if (!formData?.firstName?.trim()) {
      toast.error("First name is required.");
      setLoading(false);
      return;
    }
    const regex = /^[A-Za-z ]*$/;
    if (!regex.test(formData.firstName)) {
      toast.error("First name can only contain letters (no numbers or special characters)");
      setLoading(false);
      return
    } else if (formData.firstName.trim().length < 3) {
      toast.error("Input must be at least 3 characters long.");
      setLoading(false);
      return
    }

    if (!regex.test(formData.lastName)) {
      toast.error("Last name can only contain letters (no numbers or special characters)");
      setLoading(false);
      return
    }


    if (!formData?.email?.trim()) {
      toast.error("Email id is required.");
      setLoading(false);
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email)) {
      toast.error("Please enter a valid email address.");
      return setLoading(false);
    }


    if (!formData.gender) {
      toast.error("Select your gender");
      setLoading(false);
      return;
    }


    if (!formData?.selectedState) {
      toast.error("State is required.");
      setLoading(false);
      return;
    }

    if (!formData?.selectedCity) {
      toast.error("City is required.");
      setLoading(false);
      return;
    }


    if (!formData.dateOfBirth) {
      toast.error('Date of birth is required.');
      setLoading(false);
      return;
    }



    const dob = formatDate(formData?.dateOfBirth)

    try {
      const imageFileKey = await handleUploadFile();
      const payload = {
        command: 'signUpUsers',
        fileKey: imageFileKey,
        date_of_birth: dob,
        user_phone_number: fullPhoneNumber,
        category: selectedCategory,
        select_your_profile: selectedProfile,
        user_email_id: verifiedEmail ? verifiedEmail : formData.email,
        is_email_verified: !!verifiedEmail,
        state: formData.selectedState,
        city: formData.selectedCity,
        first_name: formData.firstName,
        last_name: formData.lastName,
        college: formData.collage,
        gender: formData.gender
      };


      const res = await apiClient.post('/signUpUsers', payload);
      if (res.data.status === "success") {
        toast.success('Successfully signed up!');
        await createUserSession(res.data.user_details.user_id)
        setTimeout(() => {
          setTrialVisible(true);
          login(res.data.user_details);
          router.push('/user-dashboard');
        }, 2000);
       
      } else {
        toast.error(res.data.errorMessage);
      }
    } catch (error) {
      toast.error('Error submitting the form');

    } finally {
      setLoading(false);
    }
  };


  // date of birth config..

  const today = new Date();

  const minDate = new Date();
  minDate.setFullYear(today.getFullYear() - 13);
  const minAgeDate = minDate.toISOString().split('T')[0];


  useEffect(() => {
    const defaultDate = new Date();
    defaultDate.setFullYear(defaultDate.getFullYear() - 13);
    setDefaultDate(defaultDate.toISOString().split('T')[0]);
  }, []);

  return (
    <div className="max-w-5xl mx-auto my-10 p-8 bg-bme_white rounded-lg shadow-2xl">
      <div className="flex items-center justify-start">
        <h2 className="text-2xl font-bold">User Sign-up</h2>
      </div>
      <hr className="mt-2 mb-4 border-gray-300" />

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block mb-2 font-medium text-text_grey text-center">Profile Image</label>
          <div className="text-center">
            <img
              src={formData.imageUri || '/assets/images/male-defaultImage.jpg'}
              alt="Profile"
              onContextMenu={(e) => e.preventDefault()}
              className="h-32 w-32 rounded-full object-cover mb-4 mx-auto cursor-pointer"
              onClick={handleImagePreviewClick}
            />
            <input
              type="file"
              accept="image/*"
              onChange={handleImageSelection}
                autoComplete="off"
              className="hidden"
              id="image-upload-input"
            />
            <p className="text-text_grey text-sm">Click to upload image (Max 5 MB)</p>
            {formData.imageUri && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="text-red-600 hover:underline"
              >
                Remove Image X
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
          {/* Left Column */}

          <div className="mb-4">
            <label className="block mb-2 font-medium text-text_grey">First name<span className="text-red-500"> *</span></label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName} 
               autoComplete="off"

              onChange={handleFirstName}
              className="border p-2 rounded w-full bme-input"
            />
            {error && error.firstName && (
              <label htmlFor="firstName"><span className="text-red-500 text-sm"> {error.firstName} </span></label>
            )}
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium text-text_grey">Last name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
                autoComplete="off"
              onChange={handleLastName}
              className="border p-2 rounded w-full bme-input"
            />
            {error && error.lastName && (
              <label htmlFor="lastName"><span className="text-red-500 text-sm"> {error.lastName} </span></label>
            )}
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium text-text_grey">Email<span className="text-red-500"> *</span></label>
            <div className='flex justify-center items-center gap-4'>
              <input
                type="email"
                name="email"
                value={formData.email}
                  autoComplete="off"
                onChange={handleInputChange}
                className="border p-2 rounded w-full bme-input"
                disabled={loading}
              />
              {formData.email && formData.email !== verifiedEmail && !otpSent ? (
                <button
                  onClick={handleSendOtp}
                  className="w-[50%] sm:w-[30%] px-3 py-2 bg-bme_blue text-white rounded-md"
                  disabled={loading}
                >
                  {loading ? "Sending OTP..." : "Verify OTP"}
                </button>
              ) : null}
            </div>
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium text-text_grey">Gender <span className="text-red-500"> *</span></label>
            <div className="flex gap-4">
              <label>
                <input
                  type="radio"
                  name="gender"
                    autoComplete="off"
                  value="Male"
                  onChange={handleInputChange}
                  checked={formData.gender === 'Male'}
                />{' '}
                Male
              </label>
              <label>
                <input
                  type="radio"
                    autoComplete="off"
                  name="gender"
                  value="Female"
                  onChange={handleInputChange}
                  checked={formData.gender === 'Female'}
                />{' '}
                Female
              </label>
            </div>
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium text-text_grey">State<span className="text-red-500"> *</span></label>
            <select
              name="selectedState"
              value={formData.selectedState}
              onChange={handleInputChange}
              className="border p-2 rounded w-full bme-input"
            >
              <option value="">Select State</option>
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium text-text_grey">City<span className="text-red-500"> *</span></label>
            <select
              name="selectedCity"
              value={formData.selectedCity}
              onChange={handleInputChange}
              className="border p-2 rounded w-full bme-input"
            >
              <option value="">Select City</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Right Column */}
          <div className="mb-4">
            <label className="block mb-2 font-medium text-text_grey">Date of Birth<span className="text-red-500"> *</span></label>
            <input
              autoComplete="off"
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
              max={minAgeDate}
              className="w-fit p-2 border border-gray-300 rounded-lg bme-input"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium text-text_grey">Organisation / Institution</label>
            <input
              type="text"
                autoComplete="off"
              name="collage"
              value={formData.collage}
              onChange={handleInputChange}
              className="border p-2 rounded w-full bme-input"
            />
          </div>
        </div>

        {/* OTP Section */}
        {otpSent && !isOtpVerified && (
          <div className="flex flex-col space-y-2">
            <label htmlFor="otp">Enter OTP<span className="text-red-500"> *</span></label>
            <div className="flex justify-center gap-2">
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
            <button type="submit" className="w-fit mx-auto custom-btn" onClick={() => handleVerifyOtp()} disabled={loading}>
              {loading ? (
                <div className='flex justify-center items-center'>
                  <LoaderButton />
                  Verifying OTP
                </div>
              ) : (
                <>Verify OTP</>
              )}
            </button>
          </div>
        )}

        <hr className="my-4  border-gray-300" />


        <div className='flex justify-start items-center'>
          <button type="submit" className=" custom-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <div className='flex justify-center items-center'>
                <LoaderButton />
                Submitting
              </div>
            ) : (
              <>Submit</>
            )}
          </button>
        </div>
      </form>
      <CustomToastContainer />

      {showCropModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-white/5 backdrop-blur-sm z-50 flex items-center justify-center p-4 ">
          <div className="bg-bme_white rounded-lg shadow-lg w-full max-w-md overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b flex justify-between items-center">
              <h3 className="font-medium text-lg">Crop image</h3>
              <button
                onClick={() => setShowCropModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            {/* Cropper Area - Simple square */}
            <div className="relative w-full h-80 bg-gray-100">
              <Cropper
                image={imageToCrop}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
                cropShape="rect"
                showGrid={false}
                style={{
                  cropAreaStyle: {
                    border: "2px solid white",
                    boxShadow: "0 0 0 1000px rgba(0,0,0,0.5)"
                  }
                }}
              />
            </div>

            {/* Simple Controls */}
            <div className="p-4">
              <div className="mb-4">
                <label className="block text-sm text-gray-600 dark:text-white mb-1">Zoom: {Math.round(zoom * 100)}%</label>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                    autoComplete="off"
                  max={3}
                  step={0.1}
                  onChange={(e) => setZoom(e.target.value)}
                  className="w-full"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCropModal(false)}
                  className="custom-btn"
                >
                  Cancel
                </button>
                <button
                  onClick={saveCroppedImage}
                  className="custom-btn"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );

};

export default UserSignupScreen;
