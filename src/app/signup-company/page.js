'use client'

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { stateCityData } from '@/app/constants/Data';
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import apiClient from "../utils/apiClient";
import LoaderButton from "../components/LoaderButton";
import Loader from "../components/Loader";
import { CustomToastContainer } from "../components/CustomToastContainer";
import { FaPencil } from "react-icons/fa6";
import SignupProductPostScreen from "./components/productPost";
import Cropper from "react-easy-crop";
import { getCroppedImg } from "../utils/cropImage";

const CompanySignUp = () => {
  const router = useRouter();
  const searchParams = useSearchParams()
  const selectedCategory = searchParams.get('selectedCategory')
  const selectedProfile = searchParams.get('selectedProfile')
  const userType = searchParams.get('userType')
  const fullPhoneNumber = searchParams.get('fullPhoneNumber')

  if (!selectedCategory || !selectedProfile || !userType || !fullPhoneNumber) {
    return <><Loader /></>
  }

  const [imageFile, setImageFile] = useState(null);
  const [fileKey, setFileKey] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [brochureKey, setBrochureKey] = useState(null);
  const [loading, setLoading] = useState(false)

  const [openProductModal, setOpenProductModal] = useState(false)
  const [openSubmitModal, setOpenSubmitModal] = useState(false)
  const [companyProducts, setCompanyProducts] = useState(0);

  const [userDetails, setUserDetails] = useState()

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef([]);
  const [otpSent, setOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState('');

  // {
  //   product_image: "",
  //   product_brochure_key: "",
  //   product_name: "",
  //   product_price: 0,
  //   product_description: "",
  //   product_specifications: "",
  // },
  const [products, setProducts] = useState([]);

  // {
  //   service_image: "",
  //   service_brochure_key: "",
  //   service_name: "",
  //   service_price: 0,
  //   service_description: "",
  //   service_specifications: "",
  // },
  const [services, setServices] = useState([]);

  const [imageUrls, setImageUrls] = useState();

  const [postData, setPostData] = useState({
    company_name: "",
    business_registration_number: "",
    company_email_id: "",
    company_located_city: "",
    company_located_state: "",
    Website: "",
    company_address: "",
    company_description: "",
  });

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

  const uploadFile = async (file) => {
    setLoading(true);
    if (!file) {
      return;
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


  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);

  // Modify the handleFileChange function
  const handleFileChange = async (event) => {
    const file = event.target.files[0];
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

      if (fileKey) {
        await deleteFileFromS3(fileKey);
      }

      const uploadedKey = await uploadFile(croppedImage);

      setImageFile(croppedImage);
      setFileKey(uploadedKey);
      setShowCropModal(false);
    } catch (e) {
      console.error('Could not crop the image', e);
      toast.error('Error cropping image');
    }
  };

  const handleBrochureChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        // 200 KB limit
        toast.error("File size must be less than 5 MB.");
        return;
      }
      const base64 = await convertToBase64(file);
      const uploadedKey = await uploadFile(file);
      setPdfFile(file);
      setBrochureKey(uploadedKey);
    } else {
      toast.info("Please upload a valid File for the brochure.");
    }
  };

  const canAddService = () => {
    if (services?.length === 0) return true;

    const lastService = services[services?.length - 1];
    return lastService && lastService.service_name


  };

  const addProduct = () => {
    if (!postData.company_name.trim()) {
      toast.error("Company name is required");
      return setLoading(false);
    }
    if (!postData.business_registration_number.trim()) {
      toast.error("Business registration number is required");
      return setLoading(false);
    }

    if (!postData.company_located_city) {
      toast.error("City is required");
      return setLoading(false);

    }
    if (!postData.company_located_state) {
      toast.error("State is required");
      return setLoading(false);
    }
    if (!postData.company_email_id.trim()) {
      toast.error("Email ID is required");
      return setLoading(false);
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(postData.company_email_id)) {
      toast.error("Please enter a valid email address.");
      return setLoading(false);
    }

    handleSubmit()
    setOpenProductModal(true)

  };

  const addService = () => {
    if (!canAddService()) {
      toast.error("Service name is required to add a new service.");
      return;
    }
    setServices([
      ...services,
      {
        service_image: "",
        service_brochure_key: "",
        service_name: "",
        service_price: 0,
        service_description: "",
        service_specifications: "",
      },
    ]);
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

  const handleSendOtp = async () => {
    setLoading(true)
    if (!postData.company_email_id.trim()) {
      toast.error('Please enter an email to send OTP.');
      setLoading(false)
      return;
    }

    if (!validateEmail(postData.company_email_id)) {
      toast.error('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    try {
      const response = await apiClient.post('/sendUpdateEmailOtp', {
        command: 'sendUpdateEmailOtp',
        email: postData.company_email_id,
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
        email: postData.company_email_id,
      });
      if (response.data.status === 'success') {
        setIsOtpVerified(true);
        setOtpSent(false)
        setVerifiedEmail(postData.company_email_id)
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

  const states = Object.keys(stateCityData);
  const cities = postData.company_located_state ? stateCityData[postData.company_located_state] : [];

  const handleSubmit = async () => {
    setLoading(true)
    if (!postData.company_name.trim()) {
      toast.error("Company name is required");
      return setLoading(false);
    }

    const regex = /^[A-Za-z0-9 ]*$/;
    if (!regex.test(postData.company_name)) {
      toast.error("Company name can only contain letters and numbers.");
      return setLoading(false);
    } else if (postData.company_name.trim().length < 3) {
      toast.error("Company name must be at least 3 characters long.");
      return setLoading(false);
    }

    if (!postData.business_registration_number.trim()) {
      toast.error("Business registration number is required");
      return setLoading(false);

    }
    if (!postData.company_located_city) {
      toast.error("City is required");
      return setLoading(false);

    }
    if (!postData.company_located_state) {
      toast.error("State is required");
      return setLoading(false);
    }
    if (!postData.company_email_id.trim()) {
      toast.error("Email ID is required");
      return setLoading(false);
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(postData.company_email_id)) {
      toast.error("Please enter a valid email address.");
      return setLoading(false);
    }


    if (services?.length > 0) {
      const invalidProduct = services.find(
        (service) => !service.service_name
      );

      if (invalidProduct) {
        toast.error("Name of the service is required");
        return setLoading(false);
      }
    }

    const payload = {
      command: "companySignUp",
      company_name: postData.company_name,
      fileKey: fileKey,
      brochureKey: brochureKey,
      business_registration_number: postData.business_registration_number,
      select_your_profile: selectedProfile || "Manufacturer",
      category: selectedCategory.value || "Electronics",
      company_located_city: postData.company_located_city,
      company_located_state: postData.company_located_state,
      company_address: postData.company_address,
      company_contact_number: fullPhoneNumber,
      company_email_id: verifiedEmail ? verifiedEmail : postData.company_email_id,
      is_email_verified: !!verifiedEmail,
      Website: postData.Website,
      company_description: postData.company_description.trim(),
      products: products,
      services: services,
    };

    try {
      const response = await apiClient.post("/companySignUp", payload);
      if (response.data.status === "success") {
        setUserDetails(response?.data?.company_details)
        setOpenProductModal(true)
      } else {
        toast.error(response.data.errorMessage || "Failed to create company profile.");
      }
    } catch (error) {
      console.error(error)
      toast.error("An error occurred while creating the company profile.");
    } finally {
      setLoading(false)
    }
  };

  // delete from s3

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

  const deleteService = async (index) => {
    const service = services[index];
    if (service.service_image) {
      try {
        await deleteFileFromS3(service.service_image);
      } catch (error) {
        console.error("Error deleting service image from S3:", error);
        toast.error("Failed to delete service image from S3.");
      }
    }

    // Check and delete service brochure from S3 if it exists
    if (service.service_brochure_key) {
      try {
        await deleteFileFromS3(service.service_brochure_key);
      } catch (error) {
        console.error("Error deleting service brochure from S3:", error);
        toast.error("Failed to delete service brochure from S3.");
      }
    }
    const updatedServices = services.filter((_, i) => i !== index);
    setServices(updatedServices);
  };

  const deleteProduct = async (index) => {
    const product = products[index];
    if (product.product_image) {
      try {
        await deleteFileFromS3(product.product_image);
      } catch (error) {
        console.error("Error deleting product image from S3:", error);
        toast.error("Failed to delete product image from S3.");
      }
    }

    if (product.product_brochure_key) {
      try {
        await deleteFileFromS3(product.product_brochure_key);
      } catch (error) {
        console.error("Error deleting product brochure from S3:", error);
        toast.error("Failed to delete product brochure from S3.");
      }
    }
    const updatedProducts = products.filter((_, i) => i !== index);
    setProducts(updatedProducts);
  };

  const removeProductImage = async (index) => {
    const product = products[index];
    if (product.product_image) {
      await deleteFileFromS3(product.product_image);
    }

    const updatedProducts = [...products];
    updatedProducts[index].product_image = "";
    setProducts(updatedProducts);
  };

  const removeProductBrochure = async (index) => {
    const product = products[index];
    if (product.product_brochure_key) {
      await deleteFileFromS3(product.product_brochure_key);
    }

    const updatedProducts = [...products];
    updatedProducts[index].product_brochure_key = "";
    setProducts(updatedProducts);
  };

  const removeServiceImage = async (index) => {
    const service = services[index];
    if (service.service_image) {
      await deleteFileFromS3(service.service_image);
    }
    const updatedServices = [...services];
    updatedServices[index].service_image = "";
    setServices(updatedServices);
  };

  const removeServiceBrochure = async (index) => {
    const service = services[index];
    if (service.service_brochure_key) {
      await deleteFileFromS3(service.service_brochure_key);
    }

    const updatedServices = [...services];
    updatedServices[index].service_brochure_key = "";
    setServices(updatedServices);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 my-10 bg-bme_white shadow-md rounded-md">
      <CustomToastContainer />
      <div className="flex items-center justify-start">
        <h2 className="text-2xl font-bold">Company Sign-up</h2>
      </div>
      <hr className="my-4 border-gray-300" />
      <div className="grid gap-4 md:grid-cols-2">
        <label>
          <label>
            <span>Company name</span>
            <span className="text-red-500"> *</span>
          </label>

          <input
            type="text"
              autoComplete="off"
            value={postData.company_name}
            onChange={(e) => handleInputChange("company_name", e.target.value)}
            className="border p-2 rounded w-full bme-input"
            required

          />
        </label>
        <label>
          <span>CIN / Business registration number</span>
          <span className="text-red-500"> *</span>

          <input
            type="text"
              autoComplete="off"
            value={postData.business_registration_number}
            onChange={(e) =>
              handleInputChange("business_registration_number", e.target.value)
            }
            className="border p-2 rounded w-full bme-input"
            required
          />
        </label>
        <label>
          <span>Company email ID</span>
          <span className="text-red-500"> *</span>

          <div className="flex justify-center items-center gap-2">
            <input
              type="email"
                autoComplete="off"
              value={postData.company_email_id}
              onChange={(e) =>
                handleInputChange("company_email_id", e.target.value)
              }
              className="border p-2 rounded w-full bme-input"
              required
            />

            {postData.company_email_id && postData.company_email_id !== verifiedEmail && !otpSent ? (
              <button
                onClick={handleSendOtp}
                className="w-[50%] sm:w-[50%] px-3 py-2 bg-bme_blue text-white rounded-md"
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Verify OTP"}
              </button>
            ) : null}
          </div>


        </label>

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



        <label>
          <span>State <span className="text-red-500"> *</span></span>
          <select
            name="selectedState"
            value={postData.company_located_state}
            onChange={(e) =>
              handleInputChange("company_located_state", e.target.value)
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
          <span>City <span className="text-red-500"> *</span></span>
          <select
            value={postData.company_located_city}
            onChange={(e) =>
              handleInputChange("company_located_city", e.target.value)
            }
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




        <label>
          <span>Website</span>
          <input
            type="url"
              autoComplete="off"
            value={postData.Website}
            onChange={(e) => handleInputChange("Website", e.target.value)}
            className="border p-2 rounded w-full bme-input"
          />
        </label>
        <label>
          <span>Company address</span>
          <input
            type="text"
              autoComplete="off"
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
          <div>Upload company logo</div>
          <input
            type="file"
              autoComplete="off"
            accept="image/*"
            id="logo_company"
            onChange={handleFileChange}
            className="border p-2 rounded hidden w-full"
          />
          {!imageFile && (
            <div className="relative mt-4 inline-block">

              <img
                src={'/assets/images/company-defaultImage.jpg'}
                alt="company logo"
                onContextMenu={(e) => e.preventDefault()}
                className="image-standard mb-2 cursor-pointer" // Clicking on the image opens file picker
              />
              <button
                type="button"
                className="absolute top-0 right-0 bg-bme_white p-2 rounded-full shadow"
                onClick={() => document.getElementById("logo_company").click()}
              >
                <FaPencil />
              </button>
            </div>
          )}
          {imageFile && (
            <img
              src={URL.createObjectURL(imageFile)}
              onContextMenu={(e) => e.preventDefault()}
              alt="Company Preview"
              className="mt-2 image-standard object-contain"
            />
          )}
          {imageFile && (
            <button onClick={async () => {
              if (fileKey) {
                await deleteFileFromS3(fileKey)
              }
              setImageFile(null)
              setFileKey(null)
              setImageUrls('/assets/images/company-defaultImage.jpg')
            }} className="text-red-500">
              Remove Image{" "}
              <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
            </button>
          )}
        </label>
        <label>
          <span>Upload company catalogue</span>
          <input
            type="file"
              autoComplete="off"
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
                setPdfFile(null)
                setBrochureKey(null)
              }} className="text-red-500">
                Remove brochure
                <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
              </button>
            </div>
          )}
        </label>
      </div>


      <div className="flex ">
        <button type="submit" className="mt-6 custom-btn" onClick={() => {
          handleSubmit()
        }} disabled={loading}>
          {loading ? (
            <div className='flex justify-center items-center'>
              <LoaderButton />
              Continue
            </div>
          ) : (
            <>Continue</>
          )}
        </button>
      </div>

      {openProductModal && fullPhoneNumber && (
        <div className="fixed inset-10 h-[90vh] md:max-w-3xl flex justify-center items-center mx-auto ">
          <SignupProductPostScreen company_contact_number={fullPhoneNumber} openSubmitModal={openSubmitModal} setOpenProductModal={setOpenProductModal} setCompanyProducts={setCompanyProducts} handleSubmit={handleSubmit} userDetails={userDetails} companyProducts={companyProducts} />
        </div>
      )}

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

export default CompanySignUp;
