'use client'

import React, { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { stateCityData, CountryCodes } from '@/app/constants/Data';
import { useRouter, useSearchParams } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import LoaderButton from "@/app/components/LoaderButton";
import apiClient from "@/app/utils/apiClient";
import { AuthContext } from "@/app/context/AuthContext";
import compressImage from "@/app/components/ImageCompressor";
import Cropper from "react-easy-crop";
import { getCroppedImg } from "@/app/utils/cropImage";
import axios from "axios";
import UserProfileImage from "@/app/components/UI/UserProfileImage";


const AdminProfileUpdate = () => {
  const { login, user, setProfileUpdated, setUser } = useContext(AuthContext);
  const router = useRouter();
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const searchParams = useSearchParams()
  const profileStr = searchParams.get('profile')
  const imageUrl = searchParams.get('imageUrl')
  const profile = profileStr ? JSON.parse(decodeURIComponent(profileStr)) : null;

  const [imageUri, setImageUri] = useState(imageUrl);
  const [phoneNumber, setPhoneNumber] = useState(profile?.user_phone_number.slice(-10));
  const [countryCode, setCountryCode] = useState(profile?.user_phone_number.slice(0, profile?.user_phone_number.length - 10));
  const [loading, setLoading] = useState(false)
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef([]);
  const [otpSent, setOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(true);

  const [postData, setPostData] = useState({
    user_phone_number: profile?.user_phone_number || "",
    user_email_id: profile?.user_email_id || "",
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    fileKey: imageUrl || "",
  });

  const [fileKey, setFileKey] = useState(profile.fileKey || null);
  const [imageRemoved, setImageRemoved] = useState(false)
  const [file, setFile] = useState('')

  const handleInputChange = (key, value) => {
    setPostData((prevState) => ({
      ...prevState,
      [key]: value,
    }));
  };

  const [error, setError] = useState({})


  // crop and select

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);

  const handleImageSelection = async (e) => {
    const file = e.target.files[0];

    if (!file) {
      toast.info("Please select a valid image.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Invalid file type. Please upload an image.");
      return;
    }

    try {
      // Compress the image before setting it
      const compressedFile = await compressImage(file);

      if (compressedFile.size > 5 * 1024 * 1024) {
        toast.error("File size exceeds 5 MB. Please upload a smaller image.");
        return;
      }

      // Show the crop modal with the compressed image
      const imageUrl = URL.createObjectURL(compressedFile);
      setImageToCrop(imageUrl);
      setShowCropModal(true);
    } catch (error) {
      console.error("Image compression failed:", error);
      toast.error("Failed to process the image.");
    }
  };

  // Function to handle crop completion
  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  // Function to handle saving the cropped image
  const saveCroppedImage = async () => {
    try {
      const croppedImage = await getCroppedImg(
        imageToCrop,
        croppedAreaPixels
      );

      setImageUri(URL.createObjectURL(croppedImage))
      setFile(croppedImage);
      setShowCropModal(false);
    } catch (e) {
      console.error('Could not crop the image', e);
      toast.error('Error cropping image');
    }
  };

  // crop and select image done

  const handleUploadImage = async () => {
    setLoading(true);
    if (!file) {
      return setFile(null);
    }
    if (fileKey) {
      await deleteFileFromS3(fileKey)
      setFileKey(null)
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
          setFileKey(res.data.fileKey)
          // toast.success('File uploaded successfuly')
          return res.data.fileKey
        }
      } else {

        toast.error(res.data.errorMessage)
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('An error occurred during file upload.');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // otp verify for phone ✅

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

  const handlePhoneChange = (e) => {
    const newPhone = e.target.value;
    setPhoneNumber(newPhone);
    setOtpSent(false);
    if (profile?.user_phone_number == countryCode + newPhone) {
      setIsOtpVerified(true);
    } else {
      setIsOtpVerified(false);
    }
  };

  const handleSendOtp = async () => {
    const fullPhoneNumber = `${countryCode}${phoneNumber}`;

    if (!/^\d{10}$/.test(phoneNumber)) {
      return toast.error("Phone number must be exactly 10 digits.");
    }

    try {
      setLoading(true);
      const otpRes = await apiClient.post(
        "/sendOtpVerificationMsg91",
        {
          command: "sendOtpVerificationMsg91",
          user_phone_number: fullPhoneNumber,
        },
        {
          headers: {
            "x-api-key": "YTY0KJTGmQ7VTdqCyiLmi5Ew4tpKK7KsagnPa5Qg",
          },
        }
      );
      if (otpRes.data?.type === "success") {
        setOtpSent(true);
        toast.success("OTP sent successfully.");
      } else {
        toast.error(otpRes.data.errorMessage);
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      toast.error("Error sending OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const enteredOTP = otp.join('');
    const fullPhoneNumber = `${countryCode}${phoneNumber}`;

    try {
      setLoading(true);
      const response = await apiClient.post('/verifyOtpMsg91', {
        command: 'verifyOtpMsg91',
        otp: enteredOTP,
        user_phone_number: fullPhoneNumber
      });
      if (response.data.type === 'success') {
        setIsOtpVerified(true);
        toast.success("Phone number verified successfully.");
      } else {
        toast.error("Invalid OTP.");
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      toast.error("Error verifying OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handlePostSubmission = async () => {
    setLoading(true)
    try {
      const fullPhoneNumber = `${countryCode}${phoneNumber}`;

      if (!postData.first_name) {
        return toast.error("First name is required")
      }

      const regex = /^[A-Za-z]*$/;
      if (!regex.test(postData.first_name)) {
        toast.error("First name can only contain letters (no numbers or special characters)");
        setLoading(false);
        return
      } else if (postData.first_name.trim().length < 3) {
        toast.error("Input must be at least 3 characters long.");
        setLoading(false);
        return
      }

      if (!regex.test(postData.last_name)) {
        toast.error("Last name can only contain letters (no numbers or special characters)");
        setLoading(false);
        return
      }


      if (!/^\d{10}$/.test(phoneNumber)) {
        return toast.error("Phone number must be exactly 10 digits.");
      }
      if (!isOtpVerified) {
        return toast.error("Phone number must be verified via OTP.");
      }
      if (!postData.user_phone_number) {
        return toast.error("Phone number is required")
      }
      if (!postData.user_email_id) {
        return toast.error("Email ID is required")
      }

      let tempFileKey = fileKey

      if (!file && imageRemoved) {
        if (fileKey) {
          tempFileKey = null
          await deleteFileFromS3(fileKey)
          setFileKey(null)
        }
      }

      const imageFileKey = file ? await handleUploadImage() : tempFileKey;

      const postPayload = {
        command: "updateUserDetails",
        user_id: profile.user_id,
        user_phone_number: fullPhoneNumber,
        user_email_id: postData.user_email_id.trim(),
        first_name: postData.first_name.trim(),
        last_name: postData.last_name.trim(),
        fileKey: imageFileKey,
      };

      const res = await apiClient.post(
        '/updateUserDetails',
        postPayload
      );
      if (res.data.status === 'success') {
        toast.success('Profile updated successfully.');
        setProfileUpdated(true)
        const res = await apiClient.post('/getUserDetails', {
          command: "getUserDetails",
          user_id: user.user_id,
        })

        const updatedUser = res.data.status_message;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setProfileUpdated(true);
        setTimeout(() => {
          router.back();
      
        }, 500);
      } else {
        toast.error(res.data.errorMessage || 'Failed to update profile.');

      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('An error occurred while updating the profile.');
    } finally {
      setLoading(false)
    }
  };

  const handleRemoveImage = async () => {
    setImageUri(null);
    setFile(null)
    setImageRemoved(true)
  };

  // delete file from s3

  const deleteFileFromS3 = async (key) => {
    setLoading(true)
    try {
      const response = await apiClient.post('/deleteFileFromS3', {
        command: 'deleteFileFromS3',
        key: key,
      });
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    } finally {
      setLoading(false)
    }
  };

  const handleFirstName = (e) => {
    const first_name = e.target.value.trim();

    handleInputChange("first_name", first_name);

    const regex = /^[A-Za-z]*$/;

    if (first_name === "") {
      error["first_name"] = "First name is required."
      return;
    } else if (!regex.test(first_name)) {
      error["first_name"] = "Input should contain only letters (no numbers or symbols)."
      return;
    } else if (first_name?.length < 3) {
      error["first_name"] = "First name must be at least 3 characters long."
      return;
    } else {
      error["first_name"] = '';
    }

  };

  const handleLastName = (e) => {
    const last_name = e.target.value.trim();

    handleInputChange("last_name", last_name);

    const regex = /^[A-Za-z]*$/;

    if (!regex.test(last_name)) {
      error["last_name"] = "Input should contain only letters (no numbers or symbols)."
      return;
    } else {
      error["last_name"] = '';
    }

  };

  const handleCancel = () => {
    let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ")
    if (confirm) {
      router.back()
    }
  }

  return (
    <div className="min-h-screen h-full flex flex-col items-center bg-bme_white">
      <div className="max-w-xl w-full p-8 space-y-">
        <h1 className="my-10 custom-h1 font-bold text-center">
          {" "}
          Update profile
        </h1>
        <div className="flex flex-col justify-center gap-2  items-center">
          <input
            type="file"
            id="file-input"
            accept="image/*"
                       autoComplete="off"
            onChange={handleImageSelection}
            className="hidden"
          />
          <label htmlFor="file-input" className="cursor-pointer">

            <img
              src={imageUri || '/assets/images/male-defaultImage.jpg'}
              alt="Profile"
              onContextMenu={(e) => e.preventDefault()}
              onError={(e) => e.target.src = '/assets/images/male-defaultImage.jpg'}
              className="w-32 h-32 rounded-full"
            />

            {/* <div className="flex justify-center items-center pt-2">
            <UserProfileImage
              fileKey={profile.fileKey}
              imageUrl={imageUri}
              name= {profile.first_name}
              size={120}
              fontSize={40}
            />
          </div> */}




          </label>
          {imageUri && fileKey && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleRemoveImage()
              }}
              className=" text-red-500 hover:underline"
            >
              Remove Image <i className="fas fa-times mr-2"></i>
            </button>
          )}

        </div>
        <p className="text-text_grey text-center text-sm mt-2">Click to upload image (Max 200KB)</p>
        <div className="flex flex-col space-y-2">
          <label htmlFor="first_name">First name<span className="text-red-500"> *</span>
            <input
              id="first_name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md bme-input"
              type="text"
                         autoComplete="off"
              value={postData.first_name}
              onChange={handleFirstName}
              placeholder="First name"
            />
            {error && error.first_name && (
              <label htmlFor="first_name"><span className="text-red-500 text-sm"> {error.first_name} </span></label>
            )}
          </label>

          <label htmlFor="last_name">Last name
            <input
              id="last_name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md bme-input"
              type="text"
                         autoComplete="off"
              value={postData.last_name}
              onChange={handleLastName}
              placeholder="Last name"
            />
            {error && error.last_name && (
              <label htmlFor="last_name"><span className="text-red-500 text-sm"> {error.last_name} </span></label>
            )}
          </label>

          <label htmlFor="user_phone_number">Phone no.<span className="text-red-500"> *</span></label>

          <div className="flex items-center justify-center space-x-2">
            <select
              id="countryCode"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="block text-center w-[40%] px-1 py-2 mr-1 border border-gray-300 bg-transparent rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              {CountryCodes.map((code, index) => (
                <option key={index} value={code.value}>
                  {code.label} ({code.value})
                </option>
              ))}
            </select>
            <input
              type="text"
              id="phoneNumber"
              value={phoneNumber}
                         autoComplete="off"
              onChange={handlePhoneChange}
              placeholder="Enter 10-digit phone number"
              required
              className="block w-full rounded-lg px-3 py-2 border bg-none border-gray-300 bg-transparent shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
            {profile?.user_phone_number != countryCode + phoneNumber && !otpSent && (
              <button
                onClick={handleSendOtp}
                className="w-[50%] px-3 py-2 custom-btn"
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Verify OTP"}
              </button>
            )}
          </div>
          {otpSent && !isOtpVerified && (
            <div className="flex flex-col space-y-2">
              <label htmlFor="otp">Enter OTP<span className="text-red-500"> *</span></label>
              <div className="flex justify-center gap-2">

                {otp.map((digit, index) => (
                  <input
                    key={index}
                    className="w-12 h-12 border rounded text-center text-xl focus:outline-none focus:border-blue-500 bme-input "
                    placeholder="•"
                      autoComplete="off"
                    type="number"
                    maxLength={1}
                    onChange={(e) => handleOTPChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    value={digit}
                    ref={(ref) => (otpInputs.current[index] = ref)}
                  />
                ))}
              </div>
              <button type="submit" className="w-fit mx-auto custom-btn" onClick={() => {
                handleVerifyOtp()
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
            </div>
          )}

          <label htmlFor="user_email_id">Email ID <span className="text-red-500"> *</span></label>
          <input
            id="user_email_id"
            className="w-full px-3 py-2 border border-gray-300 rounded-md bme-input"
            type="email"
                       autoComplete="off"
            value={postData.user_email_id}
            onChange={(e) => handleInputChange("user_email_id", e.target.value)}
            placeholder="Email ID"
          />

        </div>

        <div className="flex gap-2 mt-3">
          <button type="submit" onClick={handlePostSubmission} className="custom-btn" disabled={loading}>
            {loading ? (
              <div className='flex justify-center items-center'>
                <LoaderButton />
                Updating
              </div>
            ) : (
              <>Update</>
            )}
          </button>
          <button className="custom-btn ml-2" onClick={() => {
            handleCancel()
          }}>
            Cancel
          </button>
        </div>
      </div>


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
                  max={3}
                             autoComplete="off"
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
      <CustomToastContainer />
    </div>
  );
};

export default AdminProfileUpdate;
