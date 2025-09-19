'use client'

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import apiClient from '@/app/utils/apiClient';
import React, { useContext, useEffect, useState } from 'react';
import { stateCityData, CountryCodes } from '@/app/constants/Data';
import { toast } from 'react-toastify';
import LoaderButton from '@/app/components/LoaderButton';
import compressImage from '@/app/components/ImageCompressor';
import { useRouter } from 'next/navigation';
import { getCroppedImg } from '@/app/utils/cropImage';
import Cropper from 'react-easy-crop';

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

const CreateUser = () => {
    const [defaultDate, setDefaultDate] = useState('');
    const [userType, setUserType] = useState('Individual');
    const [selectedProfile, setSelectedProfile] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [countryCode, setCountryCode] = useState('+91');

    const router = useRouter()

    const [error, setError] = useState({})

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
        user_phone_number: '',
    });

    const [file, setFile] = useState(null);
    const [fileType, setFileType] = useState('');
    const [loading, setLoading] = useState(false);

    const states = Object.keys(stateCityData);
    const cities = formData.selectedState ? stateCityData[formData.selectedState] : [];


    //   profile type 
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
        //     toast.error("Image size must be less than 5 MB.");
        //     return;
        // }

        try {
            // Compress the image first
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
        setLoading(true)
        const fileInput = document.getElementById('fileInput');
        const file = fileInput?.files[0];

        if (file) {
            const reader = new FileReader();
            return new Promise((resolve, reject) => {
                reader.onloadend = async () => {
                    const base64 = reader.result.split(',')[1];
                    const fileType = file.type; // Get the file type dynamically
                    try {
                        const response = await apiClient.post('/uploadImage', {
                            command: 'uploadImage',
                            headers: { 'Content-Type': fileType },
                            fileBuffer: base64,
                        });

                        const result = await response.json();
                        if (response.ok && result.statusCode === 200) {
                            const body = JSON.parse(result.body);
                            resolve(body.fileKey);
                        } else {
                            reject(new Error('File upload failed'));
                        }
                    } catch (error) {
                        reject(error);
                    } finally {
                        setLoading(false)
                    }
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        }
    };


    const formatDate = (dateString) => {
        const dateObj = new Date(dateString);
        const day = String(dateObj.getDate()).padStart(2, '0');
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const year = dateObj.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const handlePhoneChange = (e) => {
        const newPhone = e.target.value;
        setPhoneNumber(newPhone);
    }

    const handleFirstName = (e) => {
        const firstName = e.target.value.trimStart();

        setFormData((prev) => ({ ...prev, firstName: firstName }));

        const regex = /^[A-Za-z ]*$/;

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

    const handleSubmit = async (e) => {
        setLoading(true)
        e.preventDefault();
        setLoading(true);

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

        if (!formData?.email?.trim()) {
            toast.error("Email id is required.");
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

        if (!formData.gender) {
            toast.error("Select your gender");
            setLoading(false);
            return;
        }

        if (!formData.dateOfBirth) {
            toast.error('Date of birth is required.');
            setLoading(false);
            return;
        }

        const dob = formatDate(formData?.dateOfBirth)
        const fullPhoneNumber = countryCode + phoneNumber

        try {
            const imageFileKey = await handleUploadFile();
            const payload = {
                command: 'signUpUsers',
                fileKey: imageFileKey,
                date_of_birth: dob,
                user_phone_number: fullPhoneNumber,
                category: selectedCategory,
                select_your_profile: selectedProfile,
                user_email_id: formData.email.trim(),
                state: formData.selectedState,
                city: formData.selectedCity,
                first_name: formData.firstName.trim(),
                last_name: formData.lastName.trim(),
                college: formData.collage.trim(),
                gender: formData.gender
            };

            const res = await apiClient.post('/signUpUsers', payload);

            if (res.data.status === "success") {
                toast.success('Successfully created account!');
                router.back()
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
        <div className="max-w-4xl mx-auto my-10 p-8 bg-bme_white rounded-lg shadow-md">
            <h2 className="custom-h1 text-center mb-6">Create a user</h2>

            <form onSubmit={handleSubmit}>
                {/* Image Upload Section - Full Width */}
                <div className="mb-6 text-center">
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
                           autoComplete="off"
                        onChange={handleImageSelection}
                        className="hidden"
                        id="image-upload-input"
                    />
                    <p className="text-text_grey">Click to upload image (Max 5MB)</p>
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

                {/* Two Column Layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* First name */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            First name<span className="text-red-500"> *</span>
                        </label>
                        <input
                            type="text"
                            name="firstName"
                                       autoComplete="off"
                            value={formData.firstName}
                            onChange={handleFirstName}
                            className="border p-2 rounded w-full bme-input"
                        />
                        {error && error.firstName && (
                            <label htmlFor="firstName"><span className="text-red-500 text-sm"> {error.firstName} </span></label>
                        )}
                    </div>

                    {/* Last name */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            Last name
                        </label>
                        <input
                            type="text"
                            name="lastName"
                                       autoComplete="off"
                            value={formData.lastName}
                            onChange={handleLastName}
                            className="border p-2 rounded w-full bme-input"
                        />
                        {error && error.lastName && (
                            <label htmlFor="lastName"><span className="text-red-500 text-sm"> {error.lastName} </span></label>
                        )}
                    </div>

                    {/* Phone no. */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            Phone no. <span className="text-red-500"> *</span>
                        </label>
                        <div className="flex items-center space-x-2">
                            <select
                                id="countryCode"
                                value={countryCode}
                                onChange={(e) => setCountryCode(e.target.value)}
                                className="block w-24 px-2 py-2 border border-gray-300 bg-transparent rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                {CountryCodes.map((code, index) => (
                                    <option key={index} value={code.value}>
                                        {code.value}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="number"
                                           autoComplete="off"
                                id="phoneNumber"
                                value={phoneNumber}
                          onChange={(e) => {
    let newVal = e.target.value.replace(/\D/g, "");
    if (newVal.length > 10) newVal = newVal.slice(0, 10); // restrict to 10
    setPhoneNumber(newVal);
  }}

                                placeholder="Enter 10-digit phone number"
                                required
                            maxLength={10}
                                className="flex-1 rounded-lg px-3 py-2 border border-gray-300 bg-transparent shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            Email <span className="text-red-500"> *</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                                       autoComplete="off"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="border p-2 rounded w-full bme-input"
                        />
                    </div>

                    {/* User Type */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            User type<span className="text-red-500"> *</span>
                        </label>
                        <select
                            className="block w-full p-2 border border-gray-300 rounded bme-input"
                            onChange={handleUserTypeSelect}
                            value={userType}
                            disabled
                        >
                            <option className='' value="normal">Individual</option>
                        </select>
                    </div>

                    {/* Profile */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            Profile<span className="text-red-500"> *</span>
                        </label>
                        <select
                            className="block w-full p-2 border border-gray-300 rounded bme-input "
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

                    {/* Category */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            Category<span className="text-red-500"> *</span>
                        </label>
                        <select
                            className="block w-full p-2 border border-gray-300 rounded bme-input"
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

                    {/* Gender */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            Gender <span className="text-red-500"> *</span>
                        </label>
                        <div className="flex gap-4">
                            <label className="inline-flex items-center">
                                <input
                                    type="radio"
                                               autoComplete="off"
                                    name="gender"
                                    value="Male"
                                    onChange={handleInputChange}
                                    checked={formData.gender === 'Male'}
                                    className="mr-2"
                                />
                                Male
                            </label>
                            <label className="inline-flex items-center">
                                <input
                                    type="radio"
                                    name="gender"
                                    value="Female"
                                               autoComplete="off"
                                    onChange={handleInputChange}
                                    checked={formData.gender === 'Female'}
                                    className="mr-2"
                                />
                                Female
                            </label>
                        </div>
                    </div>

                    {/* Date of Birth */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            Date of birth <span className="text-red-500"> *</span>
                        </label>
                        <input
                            type="date"
                                       autoComplete="off"
                            value={formData.dateOfBirth}
                            onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                            max={minAgeDate}
                            className="border p-2 rounded w-full bme-input"
                            required
                        />
                    </div>

                    {/* State */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            State<span className="text-red-500"> *</span>
                        </label>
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

                    {/* City */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            City<span className="text-red-500"> *</span>
                        </label>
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

                    {/* Organization/Institution */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium text-text_grey">
                            Institute / Company
                        </label>
                        <input
                            type="text"
                            name="collage"
                                       autoComplete="off"
                            value={formData.collage}
                            onChange={handleInputChange}
                            className="border p-2 rounded w-full bme-input"
                        />
                    </div>
                </div>

                {/* Submit Button - Centered */}
                <div className="flex justify-start gap-2 mt-8">
                    <button
                        type="submit"
                        className="custom-btn"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <div className="flex justify-center items-center">
                                <LoaderButton />
                                Submitting
                            </div>
                        ) : (
                            'Submit'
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

export default CreateUser;