'use client'
import React, { useEffect, useState, useContext, useLayoutEffect } from "react";
import { IoIosLogOut } from "react-icons/io";
import { MdOutlineDelete } from "react-icons/md";
import { GrPowerReset } from "react-icons/gr";
import { AuthContext } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";

import ToggleThemeButton from "@/app/utils/ToggleThemeButton";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import { RiVerifiedBadgeFill } from "react-icons/ri";

const UserProfileScreen = () => {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState();
  const { user, logout, profileUpdated } = useContext(AuthContext);
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const user_type = user?.user_type
  const [gender, setGender] = useState('Male')
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
  const [loading, setLoading] = useState(false)
  useLayoutEffect(() => {
    if (isModalOpen) {
      // Save the current scroll position
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Restore the scroll position
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
  }, [isModalOpen]);
  useEffect(() => {
    if (!user) {
      handleLogoutUserSession()
      logout()
      return;
    }
    fetchProfile(user.user_id);
  }, [user, profileUpdated]);

  const fetchProfile = async (userId) => {
    setLoading(true)
    setImageUrl('')
    try {
      const response = await apiClient.post("/getUserDetails", {
        command: "getUserDetails",
        user_id: userId,
      });
      if (response.data.status === "success") {
        const profileData = response.data.status_message;
        setProfile(profileData);
        setGender(profileData.gender)

        if (profileData.fileKey) {
          const imgResponse = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: profileData.fileKey,
          });
          const imgUrlData = await imgResponse.data;
          setImageUrl(imgUrlData);
        }
      } else {
        console.error("API Error:", response.data.status_message);
      }
    } catch (error) {
      console.error("Error fetching profile", error);
    } finally {
      setLoading(false)
    }
  };

  const handleUpdate = () => {
    router.push(`/user-dashboard/profile/edit/?profile=${encodeURIComponent(JSON.stringify(profile))}&imageUrl=${encodeURIComponent(imageUrl)}`);
 
  };

  const handleLogoutUserSession = async () => {
    const session_id = localStorage.getItem('session_id')

    try {
      const res = await apiClient.post("/logoutUserSession", {
        command: "logoutUserSession",
        session_id: session_id
      })

      if (res.data.status === "success") {
        localStorage.removeItem("session_id")
      }
    } catch (error) {
      console.error("Error while handleLogoutUserSession")
    }
  }


  const setDefaultImage = (user_type, gender, fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    if (user_type === "company") {
      return "/assets/images/company-defaultImage.jpg";
    } else if (user_type === "users" && gender === "Male") {
      return "/assets/images/male-defaultImage.jpg";
    } else if (user_type === "users" && gender === "Female") {
      return "/assets/images/female-defaultImage.jpg";
    } else {
      return "/assets/images/company-defaultImage.jpg";
    }
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");

    if (confirmLogout) {
      handleLogoutUserSession()
      logout()
    }
  };

  const handleDelete = async () => {
    router.push('/user-dashboard/profile/delete_account')
 
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />
      </div>
    );
  }


  // preview zoom in out starts here ✅

  const openModal = (imageUrl, fileKey) => {
    if (!imageUrl || !fileKey) {
      return
    }
    setModalImage(imageUrl || setDefaultImage(user_type, gender));
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
    setZoomLevel(1);
    setImagePosition({ top: 0, left: 0 });
    setIsDragging(false);
  };

  const resetbtn = () => {
    setZoomLevel(1);
    setImagePosition({ top: 0, left: 0 });
    setIsDragging(false)
  }

  const handleZoom = (increment) => {
    setZoomLevel(prevZoom => Math.min(Math.max(prevZoom + increment, 1), 3));
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartCoords({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const deltaX = e.clientX - startCoords.x;
      const deltaY = e.clientY - startCoords.y;
      setImagePosition(prevPosition => ({
        top: prevPosition.top + deltaY,
        left: prevPosition.left + deltaX,
      }));
      setStartCoords({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

// InfoRow Component for consistent info display
const InfoCardRow = ({ label, value, verified = false }) => (
  <div className="flex items-center justify-between py-2">
    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</span>
    <div className="flex items-center gap-2">
      <span className="text-sm font-semibold text-gray-800 dark:text-white text-right">
        {value || "Not Specified"}
      </span>
      {verified && <RiVerifiedBadgeFill className="text-green-500 flex-shrink-0" />}
    </div>
  </div>
);

// Enhanced Image Modal Component
const ImageModal = ({ imageUrl, onClose, onZoom, onReset, zoomLevel }) => (
  <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="relative max-w-4xl max-h-full">
      <img
        src={imageUrl}
        alt="Enlarged view"
        className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
        onContextMenu={(e) => e.preventDefault()}
      />
      
      <button
        onClick={onClose}
        className="absolute -top-12 right-0 text-white text-4xl hover:text-gray-300 transition-colors duration-200"
      >
        &times;
      </button>
      
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 bg-black/50 backdrop-blur-sm rounded-full p-2">
        <button
          onClick={() => onZoom(0.2)}
          className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-full transition-colors duration-200"
        >
          Zoom In +
        </button>
        <button
          onClick={() => onZoom(-0.2)}
          className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-full transition-colors duration-200"
        >
          Zoom Out -
        </button>
        <button
          onClick={onReset}
          className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors duration-200"
        >
          <GrPowerReset />
        </button>
      </div>
    </div>
  </div>
);
  return (
<div className="min-h-screen bg-bme_grey dark:from-gray-900 dark:to-gray-800 flex flex-col items-center justify-center p-4">
  <div className="w-full max-w-4xl">
    {/* Main Profile Card */}
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700">
      
      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <Loader />
        </div>
      )}

      {/* Header with Theme Toggle */}
      <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Profile</h1>
        {/* <ToggleThemeButton /> */}
      </div>

      {/* Profile Content */}
      <div className="p-6 md:p-8">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8">
          {/* Profile Image */}
          <div className="relative group">
            <div 
              className="relative cursor-pointer transform transition-transform duration-300 group-hover:scale-105"
              onClick={() => openModal(imageUrl, profile.fileKey)}
            >
              <UserProfileImage
                fileKey={profile.fileKey}
                imageUrl={imageUrl}
                name={profile.first_name}
                size={140}
                fontSize={48}
                className="border-4 border-white dark:border-gray-700 shadow-lg"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 rounded-full transition-colors duration-300" />
            </div>
          </div>

          {/* Basic Info */}
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
              {profile.first_name} {profile.last_name}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-3">{profile.select_your_profile || "Not Specified"}</p>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-medium">
                {profile.city || "No City"}
              </span>
              <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm font-medium">
                {profile.category || "No Category"}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Details Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Personal Information Card */}
          <div className="bg-gradient-to-br from-blue-20 to-indigo-20 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-100 dark:border-blue-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Personal Information</h3>
            </div>
            
            <div className="space-y-4">
              <InfoCardRow label="Email" value={profile.user_email_id} verified={profile.is_email_verified} />
              <InfoCardRow label="Phone" value={profile.user_phone_number} verified={true} />
              <InfoCardRow label="Date of Birth" value={profile.date_of_birth === "NaN/NaN/NaN" ? "Not specified" : profile.date_of_birth} />
              <InfoCardRow label="Gender" value={profile.gender} />
            </div>
          </div>

          {/* Professional Information Card */}
          <div className="bg-gradient-to-br from-green-20 to-emerald-20 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border border-green-100 dark:border-green-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Professional Information</h3>
            </div>
            
            <div className="space-y-4">
              <InfoCardRow label="Institute / Company" value={profile.college} />
              <InfoCardRow label="Profile Type" value={profile.select_your_profile} />
              <InfoCardRow label="Category" value={profile.category} />
              <InfoCardRow label="Location" value={`${profile.city}, ${profile.state}`} />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleUpdate}
            className="flex-1 max-w-md bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            Edit Profile
          </button>
          
          <button
            onClick={handleLogout}
            className="flex-1 max-w-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-semibold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
          >
            <IoIosLogOut className="text-lg" />
            Sign Out
          </button>
          
          <button
            onClick={handleDelete}
            className="flex-1 max-w-md bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
          >
            <MdOutlineDelete className="text-lg" />
            Delete Account
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-750">
        <p 
          onClick={() => router.push('/release-note')} 
          className="text-sm text-center text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 cursor-pointer transition-colors duration-300"
        >
          Version {process.env.NEXT_PUBLIC_VERSION}
        </p>
      </div>
    </div>
  </div>

  {/* Image Modal */}
  {isModalOpen && (
    <ImageModal
      imageUrl={modalImage}
      onClose={closeModal}
      onZoom={handleZoom}
      onReset={resetbtn}
      zoomLevel={zoomLevel}
    />
  )}
  
  <CustomToastContainer />
</div>
  );
};

export default UserProfileScreen;
