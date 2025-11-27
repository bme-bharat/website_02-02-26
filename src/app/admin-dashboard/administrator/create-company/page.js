
'use client'
import React, { useState } from "react";
import { toast } from "react-toastify";
import { stateCityData, CountryCodes } from '@/app/constants/Data';
import LoaderButton from "@/app/components/LoaderButton";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { FaPencil } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import compressImage from "@/app/components/ImageCompressor";
import { getCroppedImg } from "@/app/utils/cropImage";
import Cropper from "react-easy-crop";

const ProfileSelect = {
  "Biomedical Engineering Company Manufacturer": [
    "Diagnostic Equipment",
    "Wearable Health Tech",
    "Prosthetics and Implants",
    "Medical Devices",
    "Biotechnology Products",
    "Pharmaceuticals",
    "Laboratory Equipment",
    "Imaging Technology"
  ],
  "Dealer/Distributor": [
    "Medical Devices",
    "Laboratory Supplies",
    "Pharmaceuticals",
    "Healthcare IT Solutions",
    "Surgical Instruments",
    "Medical Imaging Devices",
    "Diagnostic Equipment",
    "Implantable Devices",
    "Wearable Health Monitors"
  ],
  "Biomedical Engineering Company - Service Provider": [
    "Equipment Maintenance",
    "Calibration Services",
    "Medical Imaging Services",
    "Biomedical Waste Management",
    "Installation Services",
    "Clinical Engineering Support",
    "Training and Education Services",
    "Telemedicine Services"
  ],
  "Healthcare Provider - Biomedical": [
    "Hospital Biomedical Department",
    "Clinical Lab",
    "Diagnostic Center",
    "Rehabilitation Center",
    "Home Healthcare"
  ],
  "Academic Institution - Biomedical": [
    "Biomedical Engineering Programs",
    "Research Institutions",
    "Training Centers",
    "Internship and Training Provider",
    "Healthcare Education",
    "Continuing Medical Education"
  ],
  "Regulatory Body": [
    "Medical Device Regulations",
    "Biomedical Ethics and Compliance",
    "Biotechnology Regulations",
    "Pharmaceutical Regulations",
    "Clinical Trial Oversight",
    "Quality Assurance"
  ],
  "Investor/Venture Capitalist": [
    "Medical Devices",
    "Biotechnology",
    "Pharmaceuticals",
    "Healthcare Startups",
    "Research and Development Funding"
  ],
  "Patient Advocate": [
    "Patient Education",
    "Patient Rights",
    "Healthcare Access",
    "Chronic Disease Advocacy",
    "Disability Support"
  ],
  "Healthcare IT Developer": [
    "Electronic Health Records (EHR)",
    "Telemedicine Solutions",
    "Healthcare Apps",
    "AI in Healthcare",
    "Data Analytics in Healthcare"
  ],
  "Biomedical Engineering Student": [
    "Undergraduate Student",
    "Graduate Student",
    "PhD Candidate",
    "Research Intern",
    "Project Collaborator"
  ],
  "Biomedical Engineering Professor/Academic": [
    "Lecturer",
    "Thesis Advisor",
    "Department Head",
    "Laboratory Director"
  ],
  "Biomedical Engineer": [
    "Research & Development Engineer",
    "Clinical Engineer",
    "Product Design Engineer",
    "Quality Assurance Engineer",
    "Regulatory Affairs Specialist",
    "Biomedical Engineer Sales/Service"
  ],
  "Biomedical Researcher/Scientist": [
    "Academic Researcher",
    "Industry Researcher",
    "Clinical Trials",
    "Innovation and Prototyping",
    "Medical Device Innovation",
    "Biomedical Research",
    "Clinical Research",
    "Biotechnology Research",
    "Pharmaceutical Research"
  ],
  "Consultant": [
    "Business Development Consulting",
    "Healthcare IT Consulting",
    "Regulatory Consulting",
    "Product Development Consulting",
    "Market Research Consulting",
    "Clinical Engineering Consulting",
    "Quality Assurance Consulting",
    "Medical Device Consulting"
  ],
  "Medical Professional": [
    "Decision Maker",
    "Doctor - Anaesthetist",
    "Doctor - Cardiologist"
  ],
  "Others": [
    "Others"
  ]
};

const CreateCompany = () => {
  const [userType, setUserType] = useState('company');
  const [selectedProfile, setSelectedProfile] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+91');

  const [imageFile, setImageFile] = useState(null);
  const [fileKey, setFileKey] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [brochureKey, setBrochureKey] = useState(null);
  const [loading, setLoading] = useState(false)

  const [products, setProducts] = useState([]);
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

  const router = useRouter()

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

  const handleUserTypeSelect = (event) => {
    const type = event.target.value;
    setUserType(type);
    setSelectedProfile('');
    setSelectedCategory('');
  };

  const profiles = userType === 'company' ? [...companyProfiles, "Others"] : normalProfiles;
  const categories = selectedProfile && ProfileSelect[selectedProfile] ? ProfileSelect[selectedProfile] : [];

  const handleProfileSelect = (event) => {
    const profile = event.target.value;
    setSelectedProfile(profile);
    setSelectedCategory('');
  };

  const handleCategorySelect = (event) => {
    setSelectedCategory(event.target.value);
  };
  ;
  // profile type

  const handlePhoneChange = (e) => {
    const newPhone = e.target.value;
    setPhoneNumber(newPhone);
  }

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

  const uploadFile = async (base64, type) => {
    setLoading(true)
    try {
      const response = await apiClient.post("/uploadFile", {
        command: "uploadFile",
        headers: { "Content-Type": type },
        fileBuffer: base64,
      });
      if (response.data.statusCode === 200) {
        const body = JSON.parse(response.data.body);
        return body.brochureKey || body.fileKey;
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      toast.error("File upload failed.");
      throw error;
    } finally {
      setLoading(false)
    }
  };
  // Add these new states for cropping
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);
  const [rotation, setRotation] = useState(0);
    const [aspectRatio, setAspectRatio] = useState(1);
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

    try {
      // Reset crop settings for new image
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      
      const compressedFile = await compressImage(file);
      const imageUrl = URL.createObjectURL(compressedFile);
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
      if (!croppedAreaPixels) {
        toast.error("Please adjust the crop area before saving.");
        return;
      }

      const croppedImage = await getCroppedImg(
        imageToCrop,
        croppedAreaPixels,
        rotation
      );

      if (fileKey) {
        await deleteFileFromS3(fileKey);
      }

      const uploadedKey = await uploadFile(await convertToBase64(croppedImage), croppedImage.type);

      setImageFile(croppedImage);
      setFileKey(uploadedKey);
      setShowCropModal(false);
      setImageToCrop(null);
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
      const uploadedKey = await uploadFile(base64, file.type);
      setPdfFile(file);
      setBrochureKey(uploadedKey);
    } else {
      toast.info("Please upload a valid File for the brochure.");
    }
  };

  const states = Object.keys(stateCityData);
  const cities = postData.company_located_state ? stateCityData[postData.company_located_state] : [];

  const handleSubmit = async () => {
    setLoading(true)

    if (!postData.company_name.trim()) {
      toast.error("Company name is required");
      return setLoading(false)
    }
    const regex = /^[A-Za-z0-9 ]*$/;
    if (!regex.test(postData.company_name)) {
      toast.error("Company name can only contain letters, numbers, and spaces.");
      return setLoading(false);
    } else if (postData.company_name.trim().length < 3) {
      toast.error("Company name must be at least 3 characters long.");
      return setLoading(false);
    }

    if (!postData.business_registration_number.trim()) {
      toast.error("Business registration number is required");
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

    if (!phoneNumber.trim()) {
      toast.error("phone number is required.");
      setLoading(false);
      return;
    }

    const cleanedPhoneNumber = phoneNumber.replace(/\D/g, '');

    if (cleanedPhoneNumber.length !== 10) {
      toast.error("Phone number must have exactly 10 digits.");
      setLoading(false);
      return;
    }

    if (!userType) {
      toast.error("user type is required.");
      setLoading(false);
      return;
    }

    if (!selectedProfile) {
      toast.error("Profile is required.");
      setLoading(false);
      return;
    }

    if (!selectedCategory) {
      toast.error("Category is required.");
      setLoading(false);
      return;
    }

    if (!postData.company_located_city) {
      toast.error("City is required");
      return setLoading(false);

    }
    if (!postData.company_located_state) {
      toast.error("State is required");
      return setLoading(false);
    }

    if (products?.length > 0) {
      const invalidProduct = products.find(
        (product) => !product.product_name
      );

      if (invalidProduct) {
        toast.error("Name of the product is required");
        return setLoading(false);
      }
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

    const fullPhoneNumber = countryCode + phoneNumber

    const payload = {
      command: "companySignUp",
      company_name: postData.company_name.trim(),
      fileKey: fileKey,
      brochureKey: brochureKey,
      business_registration_number: postData.business_registration_number.trim(),
      select_your_profile: selectedProfile || "Manufacturer",
      category: selectedCategory || "Electronics",
      company_located_city: postData.company_located_city,
      company_located_state: postData.company_located_state,
      company_address: postData.company_address.trim(),
      company_contact_number: fullPhoneNumber,
      company_email_id: postData.company_email_id,
      Website: postData.Website,
      company_description: postData.company_description.trim(),
      // products: products,
      // services: services,
    };
    try {
      const response = await apiClient.post("/companySignUp", payload);
      if (response.data.status === "success") {
        toast.success(
          "Company Profile Created Successfully"
        );
        router.back()

      } else {
        toast.error(response.data.errorMessage || "Failed to create company profile.");
      }
    } catch (error) {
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

  return (
    <div className="max-w-4xl mx-auto p-6 mt-10 bg-bme_white shadow-md rounded-md">
      <CustomToastContainer />
      <h1 className="custom-h1 mb-6 text-center">
        Create a company
      </h1>
      <div className="grid gap-4 md:grid-cols-2">
        <label>
          <label>
            <span>Company name</span>
            <span className="text-red-500"> *</span>
          </label>

          <input
            type="text"
            value={postData.company_name}
            onChange={(e) => handleInputChange("company_name", e.target.value)}
            className="border p-2 rounded w-full bme-input"
            required
               autoComplete="off"
          />
        </label>
        <label>
          <span>CIN / Business registration number</span>
          <span className="text-red-500"> *</span>

          <input
            type="text"
            value={postData.business_registration_number}
            onChange={(e) =>
              handleInputChange("business_registration_number", e.target.value)
            }
            className="border p-2 rounded w-full bme-input"
            required
               autoComplete="off"
          />
        </label>
        <label>
          <span>Company email ID</span>
          <span className="text-red-500"> *</span>

          <input
            type="email"
            value={postData.company_email_id}
            onChange={(e) =>
              handleInputChange("company_email_id", e.target.value)
            }
            className="border p-2 rounded w-full bme-input"
            required
               autoComplete="off"
          />
        </label>

        <div>
          <label className="block mb-2 font-medium text-text_grey">Phone no.<span className="text-red-500"> *</span> </label>
          <div className="flex items-center justify-center space-x-2 mb-4">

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
                 autoComplete="off"
              value={phoneNumber}
               onChange={(e) => {
    let newVal = e.target.value.replace(/\D/g, "");
    if (newVal.length > 10) newVal = newVal.slice(0, 10); // restrict to 10
    setPhoneNumber(newVal);
  }}

              placeholder="Enter 10-digit phone number"
              required
              className="block w-full rounded-lg px-3 py-2 border bg-none border-gray-300 bg-transparent shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block mb-2">User type<span className="text-red-500"> *</span></label>
          <select
            className="block w-full mb-4 p-2 border border-gray-300 rounded bme-input"
            onChange={handleUserTypeSelect}
            value={userType}
            disabled
          >
            <option value="company">Business</option>
          </select>
        </div>
        <div>
          <label className="block mb-2">Profile<span className="text-red-500"> *</span></label>
          <select
            className="block w-full mb-4 p-2 border border-gray-300 rounded bme-input"
            onChange={handleProfileSelect}
            value={selectedProfile}
            disabled={!userType}
          >
            <option value="">Select profile</option>
            {profiles.map(profile => (
              <option key={profile} value={profile}>{profile}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-2">Category<span className="text-red-500"> *</span></label>
          <select
            className="block w-full mb-4 p-2 border border-gray-300 rounded bme-input"
            onChange={handleCategorySelect}
            value={selectedCategory}
            disabled={categories?.length === 0}
          >
            <option value="">Select Category</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

        </div>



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
            <option value="">Select state</option>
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
            <option value="">Select city</option>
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
            value={postData.company_address}
               autoComplete="off"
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
            accept="image/*"
            id="logo_company"
               autoComplete="off"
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
                Remove berochure
                <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
              </button>
            </div>
          )}
        </label>
      </div>


      <div className="flex justify-start gap-2 mt-8">
        <button type="submit" className="custom-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <div className='flex justify-center items-center'>
              <LoaderButton />
              Submitting
            </div>
          ) : (
            <>Submit</>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            const confirmBack = window.confirm("Are you sure you want to go back?");
            if (confirmBack) {
              router.back();
            }
          }}

          className="custom-btn"
        >
          Cancel
        </button>
      </div>

        {showCropModal && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div className="bg-bme_white rounded-xl shadow-lg w-full max-w-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-2 border-b flex justify-between items-center"> {/* Reduced padding */}
        <h3 className="font-medium text-sm">Crop Image</h3> {/* Smaller text */}
        <button
          onClick={() => setShowCropModal(false)}
          className="text-gray-500 hover:text-gray-700 text-sm"
        >
          ✕
        </button>
      </div>

      {/* Cropper Area - Reduced height */}
      <div className="relative w-full h-[400px] sm:h-[450px] bg-gray-100"> {/* Reduced from 500px/550px */}
        <Cropper
          image={imageToCrop}
          crop={crop}
          zoom={zoom}
          aspect={undefined}
          cropSize={{ width: 335, height: 325 }}
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={(value) => setZoom(Number(value))}
          cropShape="rect"
          showGrid={false}
          style={{
            containerStyle: {
              width: "100%",
              height: "100%",
              backgroundColor: "white",
            },
            mediaStyle: {
              maxHeight: "100%",
              maxWidth: "100%",
              objectFit: "contain",
            },
            cropAreaStyle: {
              border: "2px solid white",
              boxShadow: "0 0 0 1000px rgba(0,0,0,0.6)",
              borderRadius: "10px",
            },
          }}
        />
      </div>

      {/* Controls - Compact version */}
      <div className="p-3"> {/* Reduced padding */}
        <div className="mb-3"> {/* Reduced margin */}
          <label className="block text-xs text-gray-600 mb-1"> {/* Smaller text */}
            Zoom: {Math.round(zoom * 100)}%
          </label>
          <input
            type="range"
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full accent-indigo-600 h-1.5" /* Thinner track */
          />
        </div>

        <div className="flex justify-end gap-2">
          <button 
            onClick={() => setShowCropModal(false)} 
            className="custom-btn text-sm py-1 px-3" /* Smaller button */
          >
            Cancel
          </button>
          <button 
            onClick={saveCroppedImage} 
            className="custom-btn text-sm py-1 px-3" /* Smaller button */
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

export default CreateCompany;
