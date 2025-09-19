'use client'

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import UserForums from '@/app/components/Profile/UserForums';
import UserResources from '@/app/components/Profile/UserResources';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import UserSessionHistoryTrack from '@/app/components/userSession/UserSessionHistoryTrack';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { formatDate } from '@/app/utils/formatDate';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useLayoutEffect, useState } from 'react';
import { GrPowerReset } from 'react-icons/gr';

const AdminUserDetails = ({ user_id }) => {
  const { user } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const [loading, setLoading] = useState(true);
  const [extraLoading, setExtraLoading] = useState(true);
  const [trackHistoryModalOpen, setTrackHistoryModalOpen] = useState(false);

  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
  const [profile, setProfileData] = useState(null);
  const [imgurls, setImgUrl] = useState()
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
  const fetchUserData = async (user_id) => {
    let profile = ''
    let imgUrl = null
    try {
      const response = await apiClient.post(
        '/getUserDetails',
        { command: 'getUserDetails', user_id: user_id }
      );
      profile = response.data.status_message;
      const profileKey = response.data.status_message.fileKey
      const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
        key: profileKey,
      });
      if (res.status === 200) {
        imgUrl = res.data
      } else {
        imgUrl = null
      }
      setProfileData(profile);
      setImgUrl(imgUrl);
    } catch (error) {
      console.error('Error fetching user details:', error);

    } finally {
      setLoading(false)
    }
  };

  useEffect(() => {
    if (user_id) {
      fetchUserData(user_id);
    }
  }, [user_id]);

  useEffect(() => {
    setTimeout(() => {
      setExtraLoading(false)
    }, 1000);
  }, [profile])

  const handleResume = async (resumeKey) => {
    try {
      const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
        key: resumeKey,
      });
      if (response.data) {
        window.open(response.data, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      console.error("Error fetching Resume URL:", error);
    }
  };

  // track history modal
  const openTrackHistoryModal = (data) => {
    setTrackHistoryModalOpen(true);
  }

  // preview zoom in out starts here ✅

  const openModal = (imgurl, fileKey) => {
    if (!imgurl || !fileKey) {
      return
    }
    setModalImage(imgurl);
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

  if (loading) return <Loader />

  if (!profile || profile?.user_type === 'BME_ADMIN' || profile?.user_type === 'BME_EDITOR') {
    return (
      <div className="flex flex-col items-center justify-center mt-10 gap-2 h-[80vh]">
        <p className='m-0 text-[16px]'>No user profile available.</p>
        <button onClick={() => router.push('/admin-dashboard/')} className='custom-btn'>Home</button>
      </div>
    );
  }



  return (
    <div className='bg-bme_grey p-5 min-h-screen'>
      <div className="max-w-5xl mx-2 sm:mx-10 md:mx-auto  p-4 bg-bme_white shadow-md rounded-lg">
        <div className="flex items-center mx-auto justify-center space-x-4">
          {/* <img
            src={imgurls || setDefaultImage(profile?.user_type, profile?.gender)}
            onContextMenu={(e) => e.preventDefault()}
            alt="Profile"
            className="w-20 h-36 object-contain rounded-full"
            onClick={() => {
              openModal()
            }}
          /> */}
          <div className="flex justify-center items-center pt-2" onClick={() => {
            openModal(imgurls, profile.fileKey)
          }} >
            <UserProfileImage
              fileKey={profile.fileKey}
              imageUrl={imgurls}
              name= {profile.first_name}
              size={90}
              fontSize={40}
            />
          </div>
          <div>
            <div className="flex flex-col justify-start m-1 mb-2">
              <span className="font-bold text-lg">{profile?.first_name}{" "}{profile?.last_name}</span>
              <span className="text-sm text-text_grey -mt-1">{profile?.select_your_profile}</span>
            </div>
            <p className="text-text_grey m-1 my-0">{profile?.gender}</p>

            <p className="text-text_grey m-1 mt-0 hover:underline cursor-pointer">
              {profile?.user_email_id}
            </p>

            {/* <p className="text-text_grey m-1">Phone: {profile?.user_phone_number}</p> */}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 p-6 mx-auto">
          <div>
            <h3 className="text-lg font-semibold">Personal Information</h3>
            <div className="flex justify-start">
              <span className="item w-44 shrink-0">Contact</span>
              <span className="mr-1">:</span>
              <span> {profile?.user_phone_number || 'Not specified'}</span>
            </div>
            <div className="flex justify-start">
              <span className="item w-44 shrink-0">User created on</span>
              <span className="mr-1">:</span>
              <span> {formatDate(profile?.user_created_on) || 'Not specified'}</span>
            </div>

            {profile?.subscription_plan && (
              <div className="flex justify-start">
                <span className="item w-44 shrink-0">Subscription plan</span>
                <span className="mr-1">:</span>
                <span> {profile?.subscription_plan || 'Not specified'}</span>
              </div>
            )}

            <div className="flex justify-start">
              <span className="item w-44 shrink-0">Subscription expires on</span>
              <span className="mr-1">:</span>
              <span> {formatDate(profile?.subscription_expires_on) || 'Not specified'}</span>
            </div>


            <div className="flex justify-start">
              <span className="item w-44 shrink-0">Last visited on</span>
              <span className="mr-1">:</span>
              <span className='mr-1'> {profile?.last_seen
                ? formatDate(profile?.last_seen)
                : profile?.user_created_on
                  ? formatDate(profile?.user_created_on)
                  : 'Not specified'}
              </span>
              <span className="text-bme_blue underline cursor-pointer" onClick={openTrackHistoryModal}>Track history</span>
            </div>


          </div>
          {profile?.college &&

            <div>
              <h3 className="text-lg font-semibold">Academic Background</h3>

              <div className="flex justify-start">
                <span className="item w-20 shrink-0">Institute / Company</span>
                <span className="mr-1">:</span>
                <span> {profile?.college || 'Not specified'}</span>
              </div>
            </div>
          }


          <div>
            <h3 className="text-lg font-semibold">Location</h3>
            <div className="flex justify-start">
              <span className="item w-20 shrink-0">City</span>
              <span className="mr-1">:</span>
              <span> {profile?.city || 'Not specified'}</span>
            </div>
            <div className="flex justify-start">
              <span className="item w-20 shrink-0">State</span>
              <span className="mr-1">:</span>
              <span> {profile?.state || 'Not specified'}</span>
            </div>
          </div>
        </div>


        <div className={`transition-opacity  duration-300 ${extraLoading ? 'opacity-0 min-h-[550px]' : 'opacity-100'}`}>
          <UserForums user_id={profile?.user_id} />

          <UserResources user_id={profile?.user_id} />

          <div className="mt-6 flex items-center justify-center gap-2">

            <button
              onClick={() => router.back()}
              className="custom-btn"
            >
              Back
            </button>
          </div>
        </div>

        {/* Modal with API-fetched data */}
        {trackHistoryModalOpen && (
          <div className="fixed  inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
            <div className="bg-bme_white rounded-lg max-w-xl w-full p-6 overflow-hidden h-[80vh]">
              <UserSessionHistoryTrack setTrackHistoryModalOpen={setTrackHistoryModalOpen} user_id={user_id} />
            </div>
          </div>
        )}

        {isModalOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div className="relative">
              <img
                src={modalImage || setDefaultImage(profile?.user_type, profile?.gender)}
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

export default AdminUserDetails;
