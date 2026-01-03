'use client'

import React, { useEffect, useState, useContext } from "react";
import { IoIosLogOut } from "react-icons/io";
import { GrPowerReset } from "react-icons/gr";
import { useRouter } from "next/navigation";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { AuthContext } from "@/app/context/AuthContext";
import Loader from "@/app/components/Loader";
import ToggleThemeButton from "@/app/utils/ToggleThemeButton";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

const UserProfileScreen = () => {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const { user, setUser, logout } = useContext(AuthContext);
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!user) {
      return <Loader />
    }

    fetchProfile(user.user_id);
  }, [user]);


  const setDefaultImage = (fileKey) => {
    return fileKey
      ? "/assets/images/bg-white.jpeg"
      : "/assets/images/male-defaultImage.jpg";
  };

  const fetchProfile = async (userId) => {
    try {
      const response = await apiClient.post("/getUserDetails", {
        command: "getUserDetails",
        user_id: userId,
      });
      if (response.data.status === "success") {
        const profileData = response.data.status_message;
        setProfile(profileData);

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
    }
  };

  const handleUpdate = () => {
    router.push(`/admin-dashboard/profile/edit/?profile=${encodeURIComponent(JSON.stringify(profile))}&imageUrl=${encodeURIComponent(imageUrl)}`);
 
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

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to Signout?");

    if (confirmLogout) {
      logout()
    }
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />
      </div>
    );
  }


  // preview zoom in out starts here ✅

  const openModal = () => {
    setModalImage(imageUrl || '/assets/images/male-defaultImage.js');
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
    <div className="p-6 flex items-start justify-center bg-bme_grey h-screen">

      <div className="max-w-4xl w-full bg-bme_white rounded-lg shadow-md p-8 relative">
        <div className="absolute top-4 right-4">
          <ToggleThemeButton />
        </div>
        <div className="flex flex-col justify-center mx-auto items-center mb-6">

          {/* <img
            src={imageUrl || setDefaultImage(profile.fileKey)}
            alt="Profile"
            onContextMenu={(e) => e.preventDefault()}
            className="w-32 h-32 object-contain rounded-full mb-4"
            onClick={() => {
              openModal()
            }}
          /> */}

          <div className="flex justify-center items-center pt-2" onClick={() => {
            openModal()
          }}>
            <UserProfileImage
              fileKey={profile.fileKey}
              imageUrl={imageUrl}
              name={profile.first_name}
              size={120}
              fontSize={40}
            />
          </div>
          <h2 className="text-2xl font-semibold text-center">
            {profile.first_name} {profile.last_name}
          </h2>
          <span className="text-sm">{profile.user_type || "Not Specified"}</span>

        </div>
        <div className="flex flex-col justify-center items-center mx-auto gap-2 mb-6">
          <div className="flex justify-start mb-2">
            <span>{profile.user_email_id || "Not Specified"}</span>
          </div>
          <div className="flex justify-start mb-2">
            <span className="font-bold ">Phone no. </span>
            <span> {profile.user_phone_number || "Not Specified"}</span>
          </div>
          <div>
          </div>
        </div>


        <button
          onClick={handleUpdate}
          className="custom-btn mb-4 md:w-1/3 block mx-auto"
        >
          Edit profile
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
  );
};

export default UserProfileScreen;
