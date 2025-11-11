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
import { RiVerifiedBadgeFill } from "react-icons/ri";
import ToggleThemeButton from "@/app/utils/ToggleThemeButton";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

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

  // preview zoom in out ends here ✅

  return (
    <div className="min-h-screen bg-bme_grey flex flex-col">
    <div className="p-6 flex items-center justify-center bg-bme_grey ">


      <div className="max-w-5xl w-full bg-bme_white rounded-lg shadow-md p-8 relative">
        {loading && (<Loader />)}
        <div className="absolute top-4 right-4">
          <ToggleThemeButton />
        </div>

        <div className="flex flex-col items-center mb-6">
          {/* <img
            src={imageUrl || setDefaultImage(user_type, gender)}
            alt="Profile"
            onContextMenu={(e) => e.preventDefault()}
            className="w-32 h-32 rounded-full object-cover mb-4"
            onClick={() => {
              openModal()
            }}
          /> */}

          <div className="flex justify-center items-center pt-2" onClick={() => {
            openModal(imageUrl, profile.fileKey)
          }}>
            <UserProfileImage
              fileKey={profile.fileKey}
              imageUrl={imageUrl}
              name= {profile.first_name}
              size={120}
              fontSize={40}
            />
          </div>

          <h2 className="text-2xl font-semibold text-center">
            {profile.first_name} {profile.last_name}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <div className="flex justify-start mb-2">
              <span className="font-bold w-32 shrink-0 ">Email</span>
              <span className="mr-1">:</span>
              <span className="flex justify-center items-center gap-1">{profile.user_email_id || "Not Specified"} {profile.is_email_verified === true ? <RiVerifiedBadgeFill style={{ fill: 'green' }} /> : null}</span>
            </div>
            <div className="flex justify-start mb-2">
              <span className="font-bold w-32 shrink-0 ">Phone no.</span>
              <span className="mr-1">:</span>
              <span className="flex justify-center items-center gap-1">{profile.user_phone_number || "Not Specified"} <RiVerifiedBadgeFill style={{ fill: 'green' }} /></span>
            </div>
            <div className="flex justify-start mb-2">
              <span className="font-bold w-32 shrink-0 ">City</span>
              <span className="mr-1">:</span>
              <span>{profile.city || "Not Specified"}</span>
            </div>
            <div className="flex justify-start mb-2">
              <span className="font-bold w-32 shrink-0 ">Profile</span>
              <span className="mr-1">:</span>
              <span>{profile.select_your_profile || "Not Specified"}</span>
            </div>
            <div className="flex justify-start mb-2">
              <span className="font-bold w-32 shrink-0 ">Institute / Company</span>
              <span className="mr-1">:</span>
              <span> {profile.college || "Not Specified"}</span>
            </div>
          </div>
          <div>
            <div className="flex justify-start mb-2">
              <span className="font-bold w-32 shrink-0 ">Category</span>
              <span className="mr-1">:</span>
              <span>{profile.category || "Not Specified"}</span>
            </div>
            <div className="flex justify-start mb-2">
              <span className="font-bold w-32 shrink-0 ">State</span>
              <span className="mr-1">:</span>
              <span>{profile.state || "Not Specified"}</span>
            </div>
            <div className="flex justify-start mb-2">
              <span className="font-bold w-32 shrink-0 ">Gender</span>
              <span className="mr-1">:</span>
              <span>{profile.gender || "Not Specified"}</span>
            </div>
            <div className="flex justify-start mb-2">
              <span className="font-bold w-32 shrink-0 ">Date of birth</span>
              <span className="mr-1">:</span>
              <span>{profile.date_of_birth === "NaN/NaN/NaN" ? "Not specified" : profile.date_of_birth}</span>
            </div>
          </div>
        </div>


        <button
          onClick={handleUpdate}
          className="custom-btn mb-4 md:w-1/3 block mx-auto"
        >
          Edit profile
        </button>

        <button
          onClick={handleDelete}
          className="flex items-center custom-btn mx-auto text-red-600 md:w-1/3 justify-center mb-4"
        >
          <MdOutlineDelete className="mr-2" /> Delete Account
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center custom-btn mx-auto text-red-600 md:w-1/3 justify-center"
        >
          <IoIosLogOut className="mr-2" /> Sign Out
        </button>

        <div>
          <p onClick={() => router.push('/release-note')} className="text-sm text-center  mt-10  hover:cursor-pointer text-bme_blue hover:underline">
            version {process.env.NEXT_PUBLIC_VERSION}
          </p>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div className="relative">
            <img
              src={modalImage}
              alt="Enlarged view"
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              style={{
                transform: `scale(${zoomLevel})`,
                transition: 'transform 0.3s',
                width: '90vw',
                height: '90vh',
                objectFit: 'contain',
                position: 'relative',
                top: imagePosition.top,
                left: imagePosition.left,
              }}
              className="cursor-pointer"
              onMouseDown={handleMouseDown}
            />
            <button
              className="absolute top-4 right-4 text-[35px] text-white  text-2xl"
              onClick={closeModal}
            >
              &times;
            </button>
            <div className="md:absolute md:bottom-4 hidden md:left-1/2 md:transform md:-translate-x-1/2 md:flex md:space-x-4">
              <button
                onClick={() => handleZoom(0.2)}
                className="bg-bme_white  px-2 py-1 rounded shadow"
              >
                Zoom In +
              </button>
              <button
                onClick={() => handleZoom(-0.2)}
                className="bg-bme_white  px-2 py-1 rounded shadow"
              >
                Zoom Out -
              </button>
              <button
                onClick={() => resetbtn()}
                className="bg-bme_white  px-2 py-1 rounded shadow"
              >
                <GrPowerReset />
              </button>
            </div>
          </div>
        </div>
      )}
      <CustomToastContainer />
    </div>
    </div>
  );
};

export default UserProfileScreen;
