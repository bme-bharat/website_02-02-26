'use client'

import React, { useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { stateCityData, CountryCodes, ProfileSelect } from "@/app/constants/Data";
import { useRouter, useSearchParams } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import LoaderButton from "@/app/components/LoaderButton";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import { FaPencil } from "react-icons/fa6";
import compressImage from "@/app/components/ImageCompressor";
import Cropper from "react-easy-crop";
import { getCroppedImg } from "@/app/utils/cropImage";

const CompanyProfileUpdate = () => {
    const router = useRouter();
    const { user, setProfileUpdated, setUser } = useContext(AuthContext);
    useEffect(() => {
        if (!user || (Array.isArray(user) && user?.length === 0)) {
            router.push('/');
        }
    }, [user, router]);

    if (!user || (Array.isArray(user) && user?.length === 0)) {
        return null;
    }

    const company_id = user.company_id;
    const [imageUrls, setImageUrls] = useState();
    const [loading, setLoading] = useState(false)
    const [loadingPhone, setLoadingPhone] = useState(false)
    const [loadingEmail, setLoadingEmail] = useState(false)
    const [error, setError] = useState('')

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const otpInputs = useRef([]);
    const [otpSent, setOtpSent] = useState(false);
    const [isOtpVerified, setIsOtpVerified] = useState(true);



    const searchParams = useSearchParams()
    const companyDataStr = searchParams.get('companyData');
    const [imageRemoved, setImageRemoved] = useState(false)
    const imageUrl = searchParams.get('imageUrl');


    const companyData = companyDataStr ? JSON.parse(companyDataStr) : null;
    // const productImages = productImagesStr ? JSON.parse(decodeURIComponent(productImagesStr)) : null;
    // const serviceImages = serviceImagesStr ? JSON.parse(decodeURIComponent(serviceImagesStr)) : null;

    const [emailOtp, setEmailOtp] = useState(['', '', '', '', '', '']);
    const emailOtpInputs = useRef([]);
    const [emailOtpSent, setEmailOtpSent] = useState(false);
    const [isEmailOtpVerified, setIsEmailOtpVerified] = useState(true);

    const [emailId, setEmailId] = useState(companyData?.company_email_id);
    const [verifiedEmail, setVerifiedEmail] = useState(companyData?.is_email_verified === true ? companyData?.company_email_id : '');

    const [imageFile, setImageFile] = useState("");
    const [fileKey, setFileKey] = useState(companyData?.fileKey || null);
    const [pdfFile, setPdfFile] = useState(companyData?.brochureKey || "");
    const [imagePreview, setImagePreview] = useState("");
    const [brochureKey, setBrochureKey] = useState(
        companyData?.brochureKey || ""
    );
    const [phoneNumber, setPhoneNumber] = useState(
        companyData?.company_contact_number.slice(-10)
    );
    const [countryCode, setCountryCode] = useState(
        companyData?.company_contact_number.slice(
            0,
            companyData?.company_contact_number.length - 10
        )
    );
    const [products, setProducts] = useState(
        companyData && companyData.products && companyData.products?.length > 0
            ? companyData.products.map((product) => ({
                product_image: product.product_image,
                product_name: product.product_name || undefined,
                product_price: product.product_price || undefined,
                product_description: product.product_description || undefined,
                product_specifications: product.product_specifications || undefined,
                product_brochure_key: product.product_brochure_key,
            }))
            : []
    );

    const [services, setServices] = useState(
        companyData && companyData.services && companyData.services?.length > 0
            ? companyData.services.map((service) => ({
                service_image: service.service_image,
                service_name: service.service_name || undefined,
                service_price: service.service_price || undefined,
                service_description: service.service_description || undefined,
                service_specifications: service.service_specifications || undefined,
                service_brochure_key: service.service_brochure_key,
            }))
            : []
    );

    const [postData, setPostData] = useState({
        company_name: companyData?.company_name || "",
        business_registration_number:
            companyData?.business_registration_number || "",
        company_email_id: companyData?.company_email_id || "",
        company_located_city: companyData?.company_located_city || "",
        company_located_state: companyData?.company_located_state || "",
        select_your_profile: companyData?.select_your_profile || "",
        category: companyData?.category || "",
        Website: companyData?.Website || "",
        company_address: companyData?.company_address || "",
        company_description: companyData?.company_description || "",
        company_contact_number: companyData?.company_contact_number || "",
    });

    useEffect(() => {
        if (imageUrl && typeof imageUrl === "string") {
            setImageUrls(imageUrl);
        } else {
            setImageUrls(`/assets/images/company-defaultImage.jpg`);
        }
    }, [imageUrl]);

    const handleInputChange = (key, value) => {
        setPostData((prevState) => ({
            ...prevState,
            [key]: value,
        }));
    };

    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result.split(",")[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    //upload file for all images and brochure
    const uploadFile = async (file) => {
        setLoading(true);
        if (!file) {
            return;
        }
        if (fileKey) {
            await deleteFileFromS3(fileKey)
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

    // profile image of company ..
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [showCropModal, setShowCropModal] = useState(false);
    const [imageToCrop, setImageToCrop] = useState(null);

    // Modify the handleFileChange function to show the crop modal
    const handleFileChange = async (event) => {
        const file = event.target.files[0];

        if (!file) {
            toast.info("Please upload a valid file.");
            return;
        }

        if (!file.type.startsWith("image/")) {
            toast.error("Please upload an image file.");
            return;
        }

        // if (file.size > 5 * 1024 * 1024) {
        //     toast.error("Image size must be less than 5 MB.");
        //     return;
        // }

        try {
            const processedFile = await compressImage(file);
            const imageUrl = URL.createObjectURL(processedFile);
            setImageToCrop(imageUrl);
            setShowCropModal(true);
        } catch (error) {
            console.error("Image processing error:", error);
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
            setImageFile(croppedImage);
            setImageUrls(URL.createObjectURL(croppedImage));
            setShowCropModal(false);

        } catch (e) {
            console.error('Could not crop the image', e);
            toast.error('Error cropping image');
        }
    };




    // company brochure ..
    const handleBrochureChange = async (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                // 200 KB limit
                toast.error("File size must be less than 5 MB.");
                return;
            }
            const base64 = await convertToBase64(file);

            if (brochureKey) {
                // Deleting the old file
                await deleteFileFromS3(brochureKey);
            }

            const uploadedKey = await uploadFile(file);
            setPdfFile(file);
            setBrochureKey(uploadedKey);
        } else {
            toast.info("Please upload a valid File for the brochure.");
        }
    };

    const states = Object.keys(stateCityData);
    const cities = postData.company_located_state
        ? stateCityData[postData.company_located_state]
        : [];

    const profileData = Object.keys(ProfileSelect).filter(profile =>
        profile.includes("Company") ||
        profile.includes("Dealer") ||
        profile.includes("Provider") ||
        profile.includes("Regulatory") ||
        profile.includes("Investor") ||
        profile.includes("Advocate") ||
        profile.includes("Academic Institution") ||
        profile.includes("Healthcare IT Developer") ||
        profile.includes("Other")
    );

    const categorydata = postData.select_your_profile
        ? ProfileSelect[postData.select_your_profile] || []
        : [];

    const deleteFileFromS3 = async (key) => {
        setLoading(true)
        try {
            const response = await apiClient.post("/deleteFileFromS3", {
                command: "deleteFileFromS3",
                key: key,
            });
        } catch (error) {
            console.error("Error deleting file:", error);
            return false;
        } finally {
            setLoading(false)
        }
    };

    // otp verify for phone ✅\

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

            if (value && index < otp.length - 1) {
                emailOtpInputs.current[index + 1].focus();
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

    const handleKeyDownEmail = (e, index) => {

        if (e.key === 'Backspace' && emailOtp[index] === '') {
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
        setIsOtpVerified(false);
    };

    const handleEmailChange = (e) => {
        const newEmail = e.target.value;
        setEmailId(newEmail);
        setEmailOtpSent(false);
        if (companyData?.company_email_id == newEmail) {
            setIsEmailOtpVerified(true);
        } else {
            setIsEmailOtpVerified(false);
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
            setLoadingEmail(false)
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

    
  useEffect(() => {
    const enteredOTP = emailOtp.join('');
    // Check if all 6 digits are entered and are numeric
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !loading) {
      handleEmailVerifyOtp();
    }
  }, [emailOtp]); // This effect runs whenever the OTP changes
    const handleSendOtp = async () => {
        setLoadingPhone(true)
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;

        if (!/^\d{10}$/.test(phoneNumber)) {
            toast.error("Phone number must be exactly 10 digits.");
            setLoadingEmail(false)
            return
        }

        try {
            const otpRes = await apiClient.post(
                "/sendOtpVerificationMsg91",
                {
                    command: "sendOtpVerificationMsg91",
                    user_phone_number: fullPhoneNumber,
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
            setLoadingPhone(false)

        }
    };

    const handleVerifyOtp = async () => {
        setLoadingPhone(true)
        const enteredOTP = otp.join('');
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;

        try {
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
            setLoadingPhone(false)

        }
    };
  // New effect to auto-verify when OTP is complete
  useEffect(() => {
    const enteredOTP = otp.join('');
    // Check if all 6 digits are entered and are numeric
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !loading) {
      handleVerifyOtp();
    }
  }, [otp]); // This effect runs whenever the OTP changes

    const handleCompanyName = (e) => {
        const company_name = e.target.value;

        handleInputChange("company_name", company_name);

        const regex = /^[A-Za-z ]*$/;

        if (company_name === "") {
            setError("Company name is required.");
            return;
        } else if (!regex.test(company_name)) {
            setError("Input should contain only letters (no numbers or symbols).");
            return;
        } else if (company_name?.length < 3) {
            setError("Company name must be at least 3 characters long.");
            return;
        } else {
            setError("");
        }

    };

    const handleSubmit = async () => {
        setLoading(true)
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;

        if (!postData.company_name.trim()) {
            toast.error("Company name is required");
            return setLoading(false)
        }
        const regex = /^[A-Za-z ]*$/;
        if (!regex.test(postData.company_name)) {
            toast.error("Company name should contain only letters (no numbers or symbols)");
            return setLoading(false);
        } else if (postData.company_name.trim().length < 3) {
            toast.error("Company name must be at least 3 characters long.");
            return setLoading(false);
        }
        if (!postData.business_registration_number.trim()) {
            toast.error("CIN / Business registration number is required");
            return setLoading(false)

        }

        if (!postData.select_your_profile) {
            toast.error("Profile is required");
            return setLoading(false)

        }

        if (!postData.category) {
            toast.error("Category is required");
            return setLoading(false)
        }

        if (!postData.company_located_state) {
            toast.error("State is required");
            return setLoading(false)

        }
        if (!postData.company_located_city) {
            toast.error("City is required");
            return setLoading(false)

        }


        if (!/^\d{10}$/.test(phoneNumber)) {
            setLoading(false)
            return toast.error("Phone number must be exactly 10 digits.");
        }

        if (!postData.company_email_id.trim()) {
            setLoading(false)
            toast.error("Email ID is required");
            return;
        }
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(postData.company_email_id)) {
            setLoading(false)
            toast.error("Please enter a valid email address.");
            return;
        }
        if (products?.length > 0) {
            const invalidProduct = products.find((product) => !product.product_name);

            if (invalidProduct) {
                setLoading(false)
                toast.error("Name of the product is required");
                return;
            }
        }

        if (services?.length > 0) {
            const invalidProduct = services.find((service) => !service.service_name);

            if (invalidProduct) {
                setLoading(false)
                toast.error("Name of the service is required");
                return;
            }
        }

        let uploadedKey = fileKey || null;

        if (!imageFile && imageRemoved) {
            if (fileKey) {
                uploadedKey = null
                await deleteFileFromS3(fileKey)
                setFileKey(null)
            }
        }
        if (imageFile) {
            uploadedKey = await uploadFile(imageFile);
        }

        const payload = {
            command: "updateCompanyProfile",
            company_name: postData.company_name.trim(),
            company_id: company_id,
            fileKey: uploadedKey,
            brochureKey: brochureKey,
            business_registration_number: postData.business_registration_number.trim(),
            select_your_profile: companyData.select_your_profile,
            category: companyData.category,
            company_located_city: postData.company_located_city,
            company_located_state: postData.company_located_state,
            select_your_profile: postData.select_your_profile,
            category: postData.category,
            company_address: postData.company_address.trim(),
            company_contact_number: isOtpVerified ? fullPhoneNumber : companyData.company_contact_number.trim(),
            // company_contact_number: fullPhoneNumber,
            is_email_verified: !!verifiedEmail,
            company_email_id: verifiedEmail ? verifiedEmail : companyData.company_email_id.trim(),
            Website: postData.Website,
            company_description: postData.company_description.trim(),
            products: products,
            services: services,
        };

        try {
            const response = await apiClient.post("/updateCompanyProfile", payload);
            if (response.data.status === "success") {
                setProfileUpdated(true)
                toast.success("Company profile updated successfully");
                const res = await apiClient.post('/getCompanyDetails', {
                    command: "getCompanyDetails",
                    company_id: user.company_id,
                })
                const updatedUser = res.data.status_message;
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setProfileUpdated(true);
                setTimeout(() => {
                    router.back();
                   
                }, 500);
            } else {
                console.error(response.data.errorMessage);

                toast.error(response.data.errorMessage || "Failed to update company profiles.");
            }
        } catch (error) {
            toast.error("An error occurred while updating the company profile.");
        } finally {
            setLoading(false)
        }
    };



    const handleCancel = () => {
        let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ")
        if (confirm) {
            router.back()
        }
    }

    return (
        <div className="py-10 bg-bme_grey">
            <div className="max-w-6xl mx-auto p-6 py-10 bg-bme_white shadow-md rounded-md ">
                <h1 className="custom-h1 mb-6 text-center">Update profile</h1>
                <div className="grid gap-4 md:grid-cols-2">
                    <label>
                        <span>
                            Company name <span className="text-red-500"> *</span>
                        </span>
                        <input
                            type="text"
                            value={postData.company_name}
                            onChange={handleCompanyName}
                            className="border p-2 rounded w-full bme-input"
                            required
                        />
                        {error && (
                            <label htmlFor="company_name"><span className="text-red-500 text-sm"> {error} </span></label>
                        )}
                    </label>

                    <label>
                        <span>
                            CIN / Business registration number{" "}
                            <span className="text-red-500"> *</span>
                        </span>
                        <input
                            type="text"
                            value={postData.business_registration_number}
                            onChange={(e) =>
                                handleInputChange("business_registration_number", e.target.value)
                            }
                            className="border p-2 rounded w-full bme-input"
                            required
                        />
                    </label>
                    <label>
                        <span>
                            Company email ID <span className="text-red-500"> *</span>
                        </span>
                        <div className="flex items-center justify-center gap-2">
                            <input
                                type="email"
                                onChange={handleEmailChange}
                                value={emailId}
                                className="border p-2 rounded w-full bme-input"
                                required
                            />
                            {emailId != verifiedEmail && !emailOtpSent && (
                                <button
                                    onClick={handleEmailSendOtp}
                                    className="w-[40%] px-3 py-2 bg-bme_blue text-white rounded-md dark:border"
                                    disabled={loadingEmail}
                                >
                                    {loadingEmail ? (
                                        <div className='flex justify-center items-center text-white '>
                                            <LoaderButton />
                                            Verify OTP
                                        </div>
                                    ) : (
                                        <>Verify OTP</>
                                    )}
                                </button>
                            )}
                        </div>
                        {emailOtpSent && !isEmailOtpVerified && (
                            <div className="flex flex-col space-y-2 my-3">
                                <label htmlFor="otp">Enter OTP<span className="text-red-500"> *</span></label>
                                <div className="flex justify-center gap-2">

                                    {emailOtp.map((digit, index) => (
                                        <input
                                            key={index}
                                            className="w-12 h-12 border rounded text-center text-xl focus:outline-none focus:border-blue-500 bme-input "
                                            placeholder="•"
                                            type="number"
                                            maxLength={1}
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

                    </label>

                    {/* profile and category */}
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
                            {profileData.map((profile) => (
                                <option key={profile} value={profile}>
                                    {profile}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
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
                            disabled={companyData?.category === postData.category}
                        >
                            <option value="">Select category</option>
                            {categorydata.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </label>



                    {/* value={postData.company_located_city} */}

                    <label>
                        <span>
                            State <span className="text-red-500"> *</span>
                        </span>
                        <select
                            name="selectedState"
                            value={postData.company_located_state}
                            onChange={(e) => {
                                handleInputChange("company_located_state", e.target.value)
                                handleInputChange("company_located_city", "");
                            }
                            }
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
                    <label>
                        <span>
                            City <span className="text-red-500"> *</span>
                        </span>
                        <select
                            value={postData.company_located_city}
                            onChange={(e) =>
                                handleInputChange("company_located_city", e.target.value)
                            }
                            className="border p-2 rounded w-full bme-input"
                            required
                            disabled={companyData?.company_located_city === postData.company_located_city}
                        >
                            <option value="">Select City</option>
                            {cities.map((city) => (
                                <option key={city} value={city}>
                                    {city}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        <label htmlFor="user_phone_number">Business phone no.<span className="text-red-500"> *</span></label>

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
                                onChange={handlePhoneChange}
                                placeholder="Enter 10-digit phone number"
                                required
                                className="block w-full rounded-lg px-3 py-2 border bg-none border-gray-300 bg-transparent shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            {companyData?.company_contact_number != countryCode + phoneNumber && !otpSent && (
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
                        {otpSent && !isOtpVerified && (
                            <div className="flex flex-col space-y-2 my-2">
                                <label htmlFor="otp">Enter OTP<span className="text-red-500"> *</span></label>
                                <div className="flex justify-center gap-2">

                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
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

                    </label>
                    <label>
                        <span>Website</span>
                        <input
                            type="url"
                            value={postData.Website}
                            onChange={(e) => handleInputChange("Website", e.target.value)}
                            className="border p-2 rounded w-full bme-input"
                        />
                    </label>
                    <label>
                        <span>Company address</span>
                        <input
                            type="text"
                            value={postData.company_address}
                            onChange={(e) =>
                                handleInputChange("company_address", e.target.value)
                            }
                            className="border p-2 rounded w-full bme-input"
                        />
                    </label>
                    <label>
                        <span>Company description</span>
                        <textarea
                            value={postData.company_description}
                            onChange={(e) =>
                                handleInputChange("company_description", e.target.value)
                            }
                            className="border p-2 rounded w-full bme-input"
                        />
                    </label>

                    <label>
                        <span>Upload company catalogue</span>
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"

                            onChange={handleBrochureChange}
                            className="border p-2 rounded w-full bme-input"
                        />
                        {brochureKey && (
                            <div className="mt-2">
                                <button onClick={async () => {
                                    if (brochureKey) {
                                        await deleteFileFromS3(brochureKey)
                                    }
                                    setPdfFile("")
                                    setBrochureKey("")
                                }} className="text-red-500">
                                    Remove Brochure
                                    <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
                                </button>
                            </div>
                        )}
                    </label>

                    <label>
                        <div>Upload company logo</div>
                        <input
                            type="file"
                            accept="image/*"
                            id="logo_company"
                            onChange={handleFileChange}
                            className="border p-2 rounded hidden w-full"
                        />


                        {imageUrls && !imageFile && (
                            <div className="relative mt-4 inline-block">

                                <img
                                    src={imageUrls || `/assets/images/company-defaultImage.jpg`}
                                    alt="company logo"
                                    className="image-standard mb-2 cursor-pointer"
                                    onContextMenu={(e) => e.preventDefault()}
                                />
                                <button
                                    type="button"
                                    className="absolute top-0 right-0 bg-bme_white p-2 rounded-full shadow"
                                    onClick={() => document.getElementById("logo_company").click()}
                                >
                                    <FaPencil />
                                </button>
                                {fileKey && (
                                    <button onClick={async () => {
                                        setImageFile("")
                                        setImageRemoved(true)
                                        setImageUrls(`/assets/images/company-defaultImage.jpg`)
                                    }} className="text-red-500">
                                        Remove Image{" "}
                                        <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
                                    </button>
                                )}


                            </div>
                        )}


                        {imageFile && (
                            <div className=""><img
                                src={URL.createObjectURL(imageFile) || `/assets/images/company-defaultImage.jpg`}
                                onContextMenu={(e) => e.preventDefault()}
                                alt="Company preview"
                                className="mt-2 image-standard object-contain" />
                                <button onClick={async () => {
                                    setImageFile("");
                                    setImageRemoved(true)
                                    setImageUrls(`/assets/images/company-defaultImage.jpg`);
                                }} className="text-red-500">
                                    Remove image{" "}
                                    <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
                                </button>
                                {/* <button
                                type="button"
                                className="absolute top-0 right-0 bg-bme_white p-2 rounded-full shadow"
                                onClick={() => document.getElementById("logo_company").click()}
                            >
                                <FaPencil />
                            </button> */}
                            </div>
                        )}


                    </label>
                </div>

                <div className="flex mt-6">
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
                    <button className="custom-btn ml-2" onClick={() => {
                        handleCancel()
                    }}>
                        Cancel
                    </button>
                </div>
                <CustomToastContainer />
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

export default CompanyProfileUpdate;
