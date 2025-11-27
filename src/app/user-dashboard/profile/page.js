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
import MyResourceList from "@/app/components/Resource/MyResourceList";
import MyUserForumList from "@/app/components/Forum/MyForumList";

const UserProfileScreen = () => {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState();
  const { user, logout, profileUpdated } = useContext(AuthContext);
  const [activeSection, setActiveSection] = useState(null);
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
<div className="flex justify-center bg-bme_grey min-h-screen">
  <div className="w-full bg-bme_white shadow-xl relative">
    {loading && (
      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <Loader />
      </div>
    )}

    {/* Main Container with Two Columns Split by Line */}
    <div className="bg-bme_white">
      <div className="flex flex-col md:flex-row">
        {/* Left Column - 30% - Profile & Personal Info */}
        <div className="w-full md:w-[30%] p-5 border-r-0 md:border-r border-gray-300">
          {/* Profile Header with Edit Button */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex flex-col items-center flex-1" style={{position:"relative",left:"20px"}}>
              <div
                className="flex justify-center items-center pt-2 cursor-pointer mb-2"
                onClick={() => openModal(imageUrl, profile.fileKey)}
              >
                <UserProfileImage
                  fileKey={profile.fileKey}
                  imageUrl={imageUrl}
                  name={profile.first_name}
                  size={120}
                  fontSize={40}
                />
              </div>
              {profile && (
                <div className="text-center mt-3">
                  <h2 className="text-xl sm:text-2xl font-semibold text-text_grey">
                    {profile.first_name} {profile.last_name}
                  </h2>
                  <p className="text-sm text-text_grey mt-1">
                    ({profile.select_your_profile || "Not Specified"})
                  </p>
                </div>
              )}
            </div>
            
            {/* Edit Profile Button - Top Right */}
            <button 
              onClick={handleUpdate}
              className="custom-btn text-xs" style={{position:"relative", bottom:"12px",fontSize:"14px"}}
            >
              Edit
            </button>
          </div>

          {/* Personal & Professional Info */}
          {profile && (
            <div className="space-y-4">
              <div className="space-y-3">
                {[
                  ["Email ID", profile.user_email_id, profile.is_email_verified],
                  ["Phone Number", profile.user_phone_number, true],
                  ["Date of Birth", profile.date_of_birth === "NaN/NaN/NaN" ? "Not specified" : profile.date_of_birth],
                  ["Gender", profile.gender],
                  ["Institute / Company", profile.college],
                  ["Category", profile.category],
                  ["Location", `${profile.city || "Not Specified"}, ${profile.state || "Not Specified"}`]
                ].map(([label, value, verified], idx) => (
                  <div key={idx} className="flex flex-wrap items-start gap-2">
                    <span className="font-semibold w-44 sm:w-48 shrink-0 text-sm">{label}</span>
                    <span>:</span>
                    <span className="flex-1 break-words flex items-center gap-1 text-sm">
                      {value || "Not Specified"}
                      {verified && <RiVerifiedBadgeFill className="text-green-500" />}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 mt-6 pt-4 border-t border-gray-300">
                <button onClick={handleDelete} className="flex items-center justify-center custom-btn text-red-600 px-5 py-2 text-sm">
                  <MdOutlineDelete className="mr-2" /> Delete account
                </button>
                <button onClick={handleLogout} className="flex items-center justify-center custom-btn text-red-600 px-5 py-2 text-sm">
                  <IoIosLogOut className="mr-2" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - 70% - Navigation & Content */}
        <div className="w-full md:w-[70%]">
          <div className="bg-white">
            {/* User Navigation Bar */}
            <div className="px-6">
              <div className="flex flex-wrap items-center gap-8">
                <button
                  onClick={() => setActiveSection('myPosts')}
                  className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                    activeSection === 'myPosts' 
                      ? 'text-purple-700' 
                      : 'text-gray-600 hover:text-purple-600'
                  }`}
                >
                  <span className="font-medium text-sm">My Posts</span>
                  {activeSection === 'myPosts' && (
                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-purple-600 rounded-full"></div>
                  )}
                </button>
                <button
                  onClick={() => setActiveSection('myResources')}
                  className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                    activeSection === 'myResources' 
                      ? 'text-orange-700' 
                      : 'text-gray-600 hover:text-orange-600'
                  }`}
                >
                  <span className="font-medium text-sm">My Resources</span>
                  {activeSection === 'myResources' && (
                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-orange-600 rounded-full"></div>
                  )}
                </button>
              </div>
            </div>
            <hr className="border-b border-gray-150" />

            {/* Dynamic Content Area */}
            <div className="min-h-[600px]">
              {activeSection === 'myPosts' && (
                <div className="w-full">
                  <MyUserForumList />
                </div>
              )}

              {activeSection === 'myResources' && (
                 <div className="w-full">
                  <MyResourceList />
                </div>
              )}

              {/* Default view when no section is selected */}
              {!activeSection && (
                <div className="flex items-center justify-center min-h-96">
                  <p className="text-text_grey text-lg">Welcome to User Dashboard</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Back Button and Version */}
    <div className="flex flex-col items-center gap-4 mt-8">
      <button onClick={() => router.back()} className="custom-btn px-5 py-2">Back</button>
      <p
        onClick={() => router.push('/release-note')}
        className="text-sm text-bme_blue hover:underline cursor-pointer"
      >
        version {process.env.NEXT_PUBLIC_VERSION}
      </p>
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
