'use client'
import React, { useEffect, useState, useContext } from "react";
import { IoIosLogOut } from "react-icons/io";
import { MdOutlineDelete } from "react-icons/md";
import { GrPowerReset } from "react-icons/gr";
import { AuthContext } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import { RiVerifiedBadgeFill } from "react-icons/ri";
import MyResourceList from "@/app/components/Resource/MyResourceList";
import MyUserForumList from "@/app/components/Forum/MyForumList";
import MyServiceEnquiryList from "@/app/components/Service/MyServiceEnquiryList";
import ImageZoomModal from "@/app/utils/ImageZoomModal"; // Import the modal component
import MyJobsApplied from "../jobs/my-applied-jobs/my-applied-jobs";

const UserProfileScreen = () => {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState();
  const { user, logout, profileUpdated } = useContext(AuthContext);
  const [activeSection, setActiveSection] = useState('myPosts'); // Set default to myPosts
  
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
  const [loading, setLoading] = useState(false)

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
    const confirmLogout = window.confirm("Are you sure you want to Signout?");

    if (confirmLogout) {
      handleLogoutUserSession()
      logout()
    }
  };

  const handleDelete = async () => {
    router.push('/user-dashboard/profile/delete_account')
  };

  // Open modal function
  const openModal = (imageUrl, fileKey) => {
    if (!imageUrl && !fileKey) {
      // If no imageUrl or fileKey, use default image
      const defaultImage = setDefaultImage(user_type, gender, fileKey);
      setModalImage(defaultImage);
      setModalOpen(true);
      return;
    }
    
    // Use provided imageUrl or fallback to default
    setModalImage(imageUrl || setDefaultImage(user_type, gender, fileKey));
    setModalOpen(true);
  };

  // Close modal function
  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="flex justify-center bg-bme_grey min-h-screen">
      <div className="w-full bg-bme_white shadow-xl relative">
        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <Loader />
          </div>
        )}

        {/* Main Container with Two Columns Split by Line */}
        <div className="bg-bme_grey">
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
                  className="border border-blue-500 text-black hover:bg-blue-50 transition-colors duration-200 px-4 py-2 rounded text-xs"
                  style={{position:"relative", bottom:"12px", fontSize:"14px"}}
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
                </div>
              )}
            </div>

            {/* Right Column - 70% - Navigation & Content */}
            <div className="w-full md:w-[70%]">
              <div className="bg-white">
                {/* User Navigation Bar */}
                <div className="px-6">
                  <div className="flex gap-2 px-4 pt-4 overflow-x-auto whitespace-nowrap scrollbar-hide">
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
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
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
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
                      )}
                    </button>
                    <button
                      onClick={() => setActiveSection('myEnquiries')}
                      className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                        activeSection === 'myEnquiries' 
                          ? 'text-green-700' 
                          : 'text-gray-600 hover:text-green-600'
                      }`}
                    >
                      <span className="font-medium text-sm">My Enquiries</span>
                      {activeSection === 'myEnquiries' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
                      )}
                    </button>
                    <button
                      onClick={() => setActiveSection('appliedJobs')}
                      className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                        activeSection === 'appliedJobs' 
                          ? 'text-green-700' 
                          : 'text-gray-600 hover:text-green-600'
                      }`}
                    >
                      <span className="font-medium text-sm">Applied Jobs</span>
                      {activeSection === 'appliedJobs' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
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

                  {activeSection === 'myEnquiries' && (
                    <div className="w-full">
                      <MyServiceEnquiryList />
                    </div>
                  )}
                  {activeSection === 'appliedJobs' && (
                    <div className="w-full">
                      <MyJobsApplied />
                    </div>
                  )}
                </div>

                {/* Back Button and Version - Moved to bottom center of 70% column */}
                <div className="flex flex-col items-center gap-4 mt-8 pb-8">
                  <button onClick={() => router.back()} className="custom-btn px-5 py-2">Back</button>
                  <p
                    onClick={() => router.push('/release-note')}
                    className="text-sm text-bme_blue hover:underline cursor-pointer"
                  >
                    version {process.env.NEXT_PUBLIC_VERSION}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Image Zoom Modal */}
        <ImageZoomModal
          imageUrl={modalImage}
          isOpen={isModalOpen}
          onClose={closeModal}
          defaultImage={setDefaultImage(user_type, gender, profile?.fileKey)}
        />
        
        <CustomToastContainer />
      </div>
    </div>
  );
};

export default UserProfileScreen;