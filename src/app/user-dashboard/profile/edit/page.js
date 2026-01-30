'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { stateCityData, CountryCodes, ProfileSelect } from '@/app/constants/Data';
import axios from "axios";
import { AuthContext } from "@/app/context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import apiClient from "@/app/utils/apiClient";
import LoaderButton from "@/app/components/LoaderButton";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import compressImage from "@/app/components/ImageCompressor";
import { getCroppedImg } from "@/app/utils/cropImage";
import Cropper from "react-easy-crop";

const UserProfileUpdateScreen = () => {
    const { user, setProfileUpdated, setUser } = useContext(AuthContext);
    const router = useRouter();
    useEffect(() => {
        if (!user || (Array.isArray(user) && user?.length === 0)) {
            router.push('/');
        }
    }, [user, router]);

    if (!user || (Array.isArray(user) && user?.length === 0)) {
        return null;
    }

    const gender = user?.gender

    const searchParams = useSearchParams()
    const profileStr = searchParams.get('profile');
    let imageUrl = searchParams.get('imageUrl');
    imageUrl === 'undefined' ? imageUrl = '' : imageUrl

    const profile = profileStr ? JSON.parse(decodeURIComponent(profileStr)) : null;

    const [imageUri, setImageUri] = useState(imageUrl);
    const [phoneNumber, setPhoneNumber] = useState(profile?.user_phone_number.slice(-10));
    const [emailId, setEmailId] = useState(profile?.user_email_id);
    const [verifiedEmail, setVerifiedEmail] = useState(profile?.is_email_verified === true ? profile?.user_email_id : '');

    const [countryCode, setCountryCode] = useState(profile?.user_phone_number.slice(0, profile?.user_phone_number.length - 10));
    const [loading, setLoading] = useState(false)
    const [loadingPhone, setLoadingPhone] = useState(false)
    const [loadingEmail, setLoadingEmail] = useState(false)

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const otpInputs = useRef([]);
    const [otpSent, setOtpSent] = useState(false);
    const [isOtpVerified, setIsOtpVerified] = useState(true);

    const [emailOtp, setEmailOtp] = useState(['', '', '', '', '', '']);
    const emailOtpInputs = useRef([]);
    const [emailOtpSent, setEmailOtpSent] = useState(false);
    const [isEmailOtpVerified, setIsEmailOtpVerified] = useState(true);

    const [error, setError] = useState({})
    const fileInputRef = useRef(null);
    const [defaultDate, setDefaultDate] = useState('');


    const [fileKey, setFileKey] = useState(profile.fileKey || null);
    const [imageRemoved, setImageRemoved] = useState(false)
    const [file, setFile] = useState('')

    const formatDateinYMD = (dateStr) => {
        if (dateStr?.includes('T')) {
            const [date] = dateStr?.split('T');
            return date;
        }

        const [day, month, year] = dateStr?.split('/');
        return `${year}-${month?.padStart(2, '0')}-${day?.padStart(2, '0')}`;
    };

    const [postData, setPostData] = useState({
        user_phone_number: profile?.user_phone_number || "",
        first_name: profile?.first_name || "",
        user_email_id: profile?.user_email_id || "",
        last_name: profile?.last_name || "",
        city: profile?.city || "",
        state: profile?.state || "",
        gender: profile?.gender || "",
        date_of_birth: formatDateinYMD(profile?.date_of_birth) || "",
        college: profile?.college || "",
        fileKey: imageUrl || "",
        select_your_profile: profile?.select_your_profile,
        category: profile?.category
    });

    const handleInputChange = (key, value) => {
        setPostData((prevState) => ({
            ...prevState,
            [key]: value,
        }));
    };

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
        if (file.type === "image/gif") {
        toast.error("GIF images are not supported");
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

    const handleEmailOTPChange = (index, value) => {
        if (/^[0-9a-zA-Z]$/.test(value) || value === '') {
            const newOtp = [...emailOtp];
            newOtp[index] = value;

            setEmailOtp(newOtp);

            if (value && index < emailOtp.length - 1) {
                emailOtpInputs.current[index + 1].focus();
            }
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && otp[index] === '') {
            // Move focus to the previous input if backspace is pressed and current is empty
            if (index > 0) {
                otpInputs.current[index - 1]?.focus();
            }
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            handleVerifyOtp();
        }
    };

    const handleKeyDownEmail = (e, index) => {


        if (e.key === 'Backspace' && emailOtp[index] === '') {
            // Move focus to the previous input if backspace is pressed and current is empty
            if (index > 0) {
                emailOtpInputs.current[index - 1]?.focus();
            }
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            handleEmailVerifyOtp()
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

    const handleEmailChange = (e) => {
        const newEmail = e.target.value;
        setEmailOtpSent(false);
        setEmailId(newEmail);
        if (profile?.user_email_id == newEmail) {
            setIsEmailOtpVerified(true);
        } else {
            setIsEmailOtpVerified(false);
        }
    };


    const handleSendOtp = async () => {
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;

        if (!/^\d{10}$/.test(phoneNumber)) {
            return toast.error("Phone number must be exactly 10 digits.");
        }

        try {
            setLoadingPhone(true);
            const otpRes = await apiClient.post(
                "/sendOtpVerificationMsg91",
                {
                    command: "sendOtpVerificationMsg91",
                    user_phone_number: fullPhoneNumber,
                },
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
            setLoadingPhone(false);
        }
    };
  useEffect(() => {
    const enteredOTP = otp.join('');
    // Check if all 6 digits are entered and are numeric
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !loading) {
      handleVerifyOtp();
    }
  }, [otp]); // This effect runs whenever the OTP changes
    const handleVerifyOtp = async () => {
        const enteredOTP = otp.join('');
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;

        try {
            setLoadingPhone(true);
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
            setLoadingPhone(false);
        }
    };

    const validateEmail = (email) => {
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        return emailRegex.test(email);
    };

    const handleEmailSendOtp = async () => {
        setLoadingEmail(true)
        if (!emailId?.trim()) {
            toast.error('Please enter an email to send OTP.');
            setLoadingEmail(false)
            return;
        }

        if (!validateEmail(emailId)) {
            toast.error('Please enter a valid email address.');
            setLoadingEmail(false);
            return;
        }

        try {
            const response = await apiClient.post('/sendUpdateEmailOtp', {
                command: 'sendUpdateEmailOtp',
                email: emailId,
                     mode:"update"
                
            });
            if (response.data.status === 'success') {
                setEmailOtpSent(true);
                setIsEmailOtpVerified(false)
                toast.success('OTP sent to your email.');
            } else {
                toast.error(response.data.errorMessage);
            }
        } catch (error) {
            toast.error('Failed to send OTP. Please try again.');
        } finally {
            setLoadingEmail(false)
        }
    };
 useEffect(() => {
    const enteredOTP = emailOtp.join('');
    // Check if all 6 digits are entered and are numeric
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !loading) {
      handleEmailVerifyOtp();
    }
  }, [emailOtp]); // This effect runs whenever the OTP changes
    const handleEmailVerifyOtp = async () => {
        setLoadingEmail(true)
        const enteredOTP = emailOtp.join('');
        if (!enteredOTP.trim()) {
            toast.error('Please enter the OTP.');
            setLoadingEmail(false)
            return;
        }
        try {
            const response = await apiClient.post('/verifyEmailOtp', {
                command: 'verifyEmailOtp',
                otp: enteredOTP,
                email: emailId,
            });
            if (response.data.status === 'success') {

                setIsEmailOtpVerified(true);
                setEmailOtpSent(false)
                setVerifiedEmail(emailId)
                setEmailOtp(new Array(emailOtp.length).fill(""));
                toast.success("Email verified successfully.");
            } else {
                toast.error(response.data.errorMessage);
            }
        } catch (error) {
            toast.error('OTP verification failed. Please try again.');
        } finally {
            setLoadingEmail(false)
        }
    };

    const states = Object.keys(stateCityData);
    const cities = postData.state ? stateCityData[postData.state] : [];

    const companyProfiles = Object.keys(ProfileSelect).filter(profile =>
        profile.includes("Company") ||
        profile.includes("Dealer") ||
        profile.includes("Provider") ||
        profile.includes("Regulatory") ||
        profile.includes("Investor") ||
        profile.includes("Advocate") ||
        profile.includes("Academic Institution") ||
        profile.includes("Healthcare IT Developer")
    );

    const normalProfiles = Object.keys(ProfileSelect).filter(profile =>
        !companyProfiles.includes(profile)
    );

    const categorydata = postData.select_your_profile
        ? ProfileSelect[postData.select_your_profile] || []
        : [];

    const formatDate = (dateString) => {
        const dateObj = new Date(dateString);
        const day = String(dateObj.getDate()).padStart(2, '0');
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const year = dateObj.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const handleFirstName = (e) => {
        const first_name = e.target.value.trimStart();

        handleInputChange("first_name", first_name);

        const regex = /^[A-Za-z ]*$/;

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


    const handlePostSubmission = async () => {
        setLoading(true)
        try {
            const fullPhoneNumber = `${countryCode}${phoneNumber}`;
            if (!postData.first_name) {
                toast.error("First name is required")
                return setLoading(false);
            }
            const regex = /^[A-Za-z ]*$/;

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

            if (!postData.select_your_profile) {
                toast.error("Profile is required");
                return setLoading(false)

            }

            if (!postData.category) {
                toast.error("Category is required");
                return setLoading(false)
            }

            if (!postData.state.trim()) {
                toast.error("State is required.");
                setLoading(false);
                return;
            }

            if (!postData.city.trim()) {
                toast.error("City is required.");
                setLoading(false);
                return;
            }

            if (!/^\d{10}$/.test(phoneNumber)) {
                return toast.error("Phone number must be exactly 10 digits.");
            }
            if (countryCode != '+91') {
                return toast.error("Phone number must be verified via OTP.");
            }
            if (!isOtpVerified) {
                return toast.error("Phone number must be verified via OTP.");
            }
            if (!postData.user_phone_number.trim()) {
                return toast.error("Phone number is required")
            }
            if (!emailId.trim()) {
                return toast.error("Email ID is required")
            }
            if (!postData.gender) {
                return toast.error("Gender is required")
            }
            if (!postData.date_of_birth) {
                toast.error('Date of birth is required.');
                setLoading(false);
                return;
            }

            let tempFileKey = fileKey

            const dob = formatDate(postData?.date_of_birth)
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
                is_email_verified: !!verifiedEmail,
                // user_email_id: emailId,
                user_email_id: verifiedEmail ? verifiedEmail : emailId,
                first_name: postData.first_name.trim(),
                last_name: postData.last_name.trim(),
                city: postData.city,
                state: postData.state,
                select_your_profile: postData.select_your_profile,
                category: postData.category,
                date_of_birth: dob,
                gender: postData.gender,
                college: postData.college.trim(),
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
            console.error(error)
            toast.error('An error occurred while updating the profile.');
        } finally {
            setLoading(false)
        }
    };

    const handleRemoveImage = async () => {
    setImageUri(null);
    setFile(null);
    setImageRemoved(true);

    // 🔥 THIS LINE FIXES THE ISSUE
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
    };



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

    // date of birth config..

    const today = new Date();
    const minAgeDate = new Date(today.setFullYear(today.getFullYear() - 13)).toISOString().split('T')[0];

    useEffect(() => {
        const defaultDate = new Date();
        defaultDate.setFullYear(defaultDate.getFullYear() - 13);
        setDefaultDate(defaultDate.toISOString().split('T')[0]);
    }, []);

    return (
        <div className="min-h-screen flex flex-col items-center bg-bme_grey">
            <div className="max-w-5xl w-full p-8 space-y-6">
                <h1 className=" custom-h1 font-bold text-center">
                    Update profile
                </h1>
                <div className="flex flex-col gap-2 items-center justify-center">
                    <input
                        type="file"
                        id="file-input"
                        ref={fileInputRef}
                        accept="image/jpeg,image/png,image/webp"
                          autoComplete="off"
                        onChange={handleImageSelection}
                        className="hidden"
                    />
                    <label htmlFor="file-input" className="cursor-pointer">
                        <img
                            src={imageUri || (gender === "Male" ? "/assets/images/male-defaultImage.jpg" : "/assets/images/female-defaultImage.jpg")}
                            alt="Profile"
                            onContextMenu={(e) => e.preventDefault()}
                            className="w-32 h-32 rounded-full object-cover"
                        />
                    </label>
                    {imageUri && (fileKey || file) && (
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
                <p className="text-text_grey text-center text-sm mt-3">Click to upload image (Max 5 MB)</p>

                {/* Two-column layout using CSS Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* First Column */}
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="first_name">First name<span className="text-red-500"> *</span></label>
                            <input
                                id="first_name"
                                  autoComplete="off"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md bme-input bme-input"
                                type="text"
                                value={postData.first_name}
                                onChange={handleFirstName}
                                placeholder="First name"
                            />
                            {error && error.first_name && (
                                <label htmlFor="first_name"><span className="text-red-500 text-sm"> {error.first_name} </span></label>
                            )}
                        </div>

                        <div>
                            <label htmlFor="last_name">Last name</label>
                            <input
                                id="last_name"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md bme-input bme-input"
                                type="text"
                                value={postData.last_name}
                                onChange={handleLastName}
                                placeholder="Last name"
                                  autoComplete="off"
                            />
                            {error && error.last_name && (
                                <label htmlFor="first_name"><span className="text-red-500 text-sm"> {error.last_name} </span></label>
                            )}
                        </div>

                        <div>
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
                                    type="number"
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
                                        className="w-[50%] px-3 py-2 bg-bme_blue text-white rounded-md"
                                        disabled={loadingPhone}
                                    >
                                        {loadingPhone ? (
                                            <div className='flex justify-center items-center text-white'>
                                                <LoaderButton />
                                                Verify OTP
                                            </div>
                                        ) : (
                                            <>Verify OTP</>
                                        )}
                                    </button>
                                )}
                            </div>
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
                                            type="number"
                                            maxLength={1}
                                              autoComplete="off"
                                            onChange={(e) => handleOTPChange(index, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(e, index)}
                                            value={digit}
                                            ref={(ref) => (otpInputs.current[index] = ref)}
                                        />
                                    ))}
                                </div>
                                <button type="submit" className="w-fit mx-auto custom-btn" onClick={() => {
                                    handleVerifyOtp()
                                }} disabled={loadingPhone}>
                                    {loadingPhone ? (
                                        <div className='flex justify-center items-center'>
                                            <LoaderButton />
                                            Verify OTP
                                        </div>
                                    ) : (
                                        <>Verify OTP</>
                                    )}
                                </button>
                            </div>
                        )}

                        {/* profile and category */}
                        <div>
                            <label>
                                <span>
                                    Profile <span className="text-red-500"> *</span>
                                </span>
                                <select
                                    value={postData.select_your_profile}
                                    onChange={(e) => {
                                        handleInputChange("select_your_profile", e.target.value)
                                        handleInputChange("category", "");
                                    }}
                                    className="border p-2 rounded w-full bme-input"
                                    required
                                >
                                    <option value="">Select your profile</option>
                                    {normalProfiles.map((profile) => (
                                        <option key={profile} value={profile}>
                                            {profile}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

{/* Mobile-only Category */}
<label className="block md:hidden">
  <span>
    Category <span className="text-red-500"> *</span>
  </span>
  <select
    value={postData.category}
    onChange={(e) => handleInputChange("category", e.target.value)}
    className="border p-2 rounded w-full bme-input"
    required
    disabled={profile?.category === postData.category}
  >
    <option value="">Select category</option>
    {categorydata.map((category) => (
      <option key={category} value={category}>
        {category}
      </option>
    ))}
  </select>
</label>




                        <div>
                            <label>
                                <span>State <span className="text-red-500"> *</span></span>
                                <select
                                    name="selectedState"
                                    value={postData.state}
                                    onChange={(e) => {
                                        handleInputChange("state", e.target.value)
                                        handleInputChange("city", "")
                                    }}
                                    className="border p-2 rounded w-full bme-input"
                                    required
                                >
                                    <option value="">Select State</option>
                                    {states.map((state) => (
                                        <option key={state} value={state}>
                                            {state}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        {/* Mobile-only City */}
<label className="block md:hidden">
  <span>
    City <span className="text-red-500"> *</span>
  </span>
  <select
    value={postData.city}
    onChange={(e) => handleInputChange("city", e.target.value)}
    className="border p-2 rounded w-full bme-input"
    required
  >
    <option value="">Select City</option>
    {cities.map((city) => (
      <option key={city} value={city}>
        {city}
      </option>
    ))}
  </select>
</label>

                        <div>
                            <label htmlFor="college">Institute / Company</label>
                            <input
                              autoComplete="off"
                                id="college"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md bme-input bme-input"
                                type="text"
                                value={postData.college}
                                onChange={(e) => handleInputChange("college", e.target.value)}
                                placeholder="Institute / Company"
                            />
                        </div>
                    </div>

                    {/* Second Column */}
                    <div className="space-y-4">
                        <div className="sm:mb-6">
                            <label htmlFor="user_email_id">Email ID <span className="text-red-500"> *</span></label>
                            <div className="flex justify-center items-center gap-2">
                                <input
                                    id="user_email_id"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bme-input bme-input"
                                    type="email"
                                      autoComplete="off"
                                    onChange={handleEmailChange}
                                    value={emailId}
                                    placeholder="Email ID"
                                />
                                {emailId != verifiedEmail && !emailOtpSent && (
                                    <button
                                        onClick={handleEmailSendOtp}
                                        className="w-[40%] px-3 py-2 bg-bme_blue text-white rounded-md"
                                        disabled={loadingEmail}
                                    >
                                        {loadingEmail ? (
                                            <div className='flex justify-center items-center text-white'>
                                                <LoaderButton />
                                                Verify OTP
                                            </div>
                                        ) : (
                                            <>Verify OTP</>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                        {emailOtpSent && !isEmailOtpVerified && (
                            <div className="flex flex-col space-y-2">
                                <label htmlFor="otp">Enter OTP<span className="text-red-500"> *</span></label>
                                <div className="flex justify-center gap-2">
                                    {emailOtp.map((digit, index) => (
                                        <input
                                            key={index}
                                            className="w-12 h-12 border rounded text-center text-xl appearance-none peer focus:outline-none focus:border-blue-500"
                                            placeholder="•"
                                            type="number"
                                            maxLength={1}
                                              autoComplete="off"
                                            onKeyDown={(e) => handleKeyDownEmail(e, index)}
                                            onChange={(e) => handleEmailOTPChange(index, e.target.value)}
                                            value={digit}
                                            ref={(ref) => (emailOtpInputs.current[index] = ref)}
                                        />
                                    ))}
                                </div>
                                <button type="submit" className="w-fit mx-auto custom-btn" onClick={() => {
                                    handleEmailVerifyOtp()
                                }} disabled={loadingEmail}>
                                    {loadingEmail ? (
                                        <div className='flex justify-center items-center w-[40%] sm:w-auto'>
                                            <LoaderButton />
                                            Verify OTP
                                        </div>
                                    ) : (
                                        <>Verify OTP</>
                                    )}
                                </button>
                            </div>
                        )}

                        <div className="">
                            <label className="block mb-2 font-medium text-text_grey">Gender<span className="text-red-500"> *</span></label>
                            <div className="flex items-center">
                                <input
                                    id="genderMale"
                                    type="radio"
                                      autoComplete="off"
                                    value="Male"
                                    checked={postData.gender === "Male"}
                                    onChange={(e) => handleInputChange("gender", e.target.value)}
                                    className="mr-2"
                                />
                                <label htmlFor="genderMale" className="mr-4">
                                    Male
                                </label>

                                <input
                                    id="genderFemale"
                                    type="radio"
                                      autoComplete="off"
                                    value="Female"
                                    checked={postData.gender === "Female"}
                                    onChange={(e) => handleInputChange("gender", e.target.value)}
                                    className="mr-2"
                                />
                                <label htmlFor="genderFemale">Female</label>
                            </div>
                        </div>

                        <div className="">
                            <label htmlFor="date_of_birth">Date of birth <span className="text-red-500"> *</span></label>
                            <input
                                id="date_of_birth"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md bme-input "
                                type="date"
                                  autoComplete="off"
                                value={postData.date_of_birth}
                                onChange={(e) => handleInputChange("date_of_birth", e.target.value)}
                                max={minAgeDate}
                                required
                            />
                        </div>

   <div>

                           {/* Desktop-only Category */}
<label className="hidden md:block">
  <span>
    Category <span className="text-red-500"> *</span>
  </span>
  <select
    value={postData.category}
    onChange={(e) =>
      handleInputChange("category", e.target.value)
    }
    className="border p-2 rounded w-full bme-input"
    required
    disabled={profile?.category === postData.category}
  >
    <option value="">Select category</option>
    {categorydata.map((category) => (
      <option key={category} value={category}>
        {category}
      </option>
    ))}
  </select>
</label>

                        </div>

                        <div>
                          <label className="hidden md:block">
                                <span>City <span className="text-red-500"> *</span></span>
                                <select
                                    value={postData.city}
                                    onChange={(e) =>
                                        handleInputChange("city", e.target.value)
                                    }
                                    className="border p-2 rounded w-full bme-input bme-input"
                                    required
                                >
                                    <option value="">Select City</option>
                                    {cities.map((city) => (
                                        <option key={city} value={city}>
                                            {city}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                     

                    </div>
                </div>

                <div className="flex gap-2 mt-6">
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
                    <button className="custom-btn" onClick={() => {
                        const confirmBack = window.confirm("Are you sure you want to go back?");
                        if (confirmBack) {
                            router.back();
                        }
                    }}
                    >
                        Cancel
                    </button>
                </div>
            </div>
            <CustomToastContainer />

            {showCropModal && (
                <div className="fixed inset-0 bg-black/50 dark:bg-white/5 backdrop-blur-sm z-50 flex items-center justify-center p-4">

                    <div className="bg-white dark:bg-bme_white rounded-lg shadow-lg w-full max-w-md overflow-hidden">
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
                                      autoComplete="off"
                                    min={1}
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

export default UserProfileUpdateScreen;
