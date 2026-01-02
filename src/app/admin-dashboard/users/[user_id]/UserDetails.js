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
  const [activeTab, setActiveTab] = useState('forums');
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
  return () => {
    setProfileData(null);
    setImgUrl(null);
    setLoading(true);
  };
}, [user_id]);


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
  <div className="max-w-6xl mx-auto bg-bme_white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden">
    <div className="flex flex-col lg:flex-row">
      {/* Left Column - 35% with user info */}
      <div className="w-full lg:w-[35%] p-5  lg:p-6 border-b lg:border-b-0 lg:border-r border-gray-300 dark:border-gray-700">
        {/* Top Header with Back button */}
        <div className="flex justify-between items-center mb-6 pb-4 ">
          <button 
            className="flex items-center gap-2 text-gray-600 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 px-3 py-1.5 rounded-md transition-all duration-200 group"
            onClick={() => router.back()}
          >
            <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="font-medium">Back</span>
          </button>
        </div>

        {/* User Profile Image and Name */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div 
              className="cursor-pointer transform hover:scale-105 transition-transform duration-200"
              onClick={() => openModal(imgurls, profile.fileKey)}
            >
              <UserProfileImage
                fileKey={profile.fileKey}
                imageUrl={imgurls}
                name={profile.first_name}
                size={120}
                fontSize={50}
                className="rounded-xl border-4 border-white dark:border-gray-800 shadow-lg"
              />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {profile?.first_name} {profile?.last_name}
          </h1>
          <p className="text-lg text-blue-600 dark:text-blue-400 font-medium mb-4">
            {profile?.select_your_profile}
          </p>

          {/* Gender and Email */}
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            {profile?.gender && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium">
                {profile.gender}
              </span>
            )}
            {profile?.user_email_id && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full text-sm font-medium">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                {profile.user_email_id}
              </span>
            )}
          </div>
        </div>

        {/* User Details */}
        <div className="space-y-6">
          {/* Personal Information */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-5 transition-colors duration-300">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Personal Information
            </h3>
            
            <div className="space-y-3">
              {profile?.user_phone_number && (
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-1">Contact</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{profile.user_phone_number}</p>
                  </div>
                </div>
              )}

              {profile?.user_created_on && (
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-1">User Created</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{formatDate(profile.user_created_on)}</p>
                  </div>
                </div>
              )}

              {profile?.subscription_plan && (
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-1">Subscription Plan</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{profile.subscription_plan}</p>
                  </div>
                </div>
              )}

              {profile?.subscription_expires_on && (
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-1">Subscription Expires</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{formatDate(profile.subscription_expires_on)}</p>
                  </div>
                </div>
              )}

              {(profile?.last_seen || profile?.user_created_on) && (
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-1">Last Visited</p>
                    <div className="flex items-center gap-2">
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {profile?.last_seen ? formatDate(profile.last_seen) : profile?.user_created_on ? formatDate(profile.user_created_on) : 'Not specified'}
                      </p>
                      <button 
                        onClick={openTrackHistoryModal}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline transition-colors text-sm"
                      >
                        Track history
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Academic Background */}
          {profile?.college && (
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-5 transition-colors duration-300">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                Academic Background
              </h3>
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-1">Institute / Company</p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{profile.college}</p>
                </div>
              </div>
            </div>
          )}

          {/* Location */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-5 transition-colors duration-300">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Location
            </h3>
            <div className="space-y-3">
              {profile?.city && (
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 11111.314 0z" />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-1">City</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{profile.city}</p>
                  </div>
                </div>
              )}
              {profile?.state && (
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-1">State</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{profile.state}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - 65% with Navbar */}
      <div className="w-full lg:w-[65%] flex flex-col">
        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-4 px-6 pt-4" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('forums')}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${
                activeTab === 'forums'
                  ? 'border-b-2 border-blue-500'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              Forums
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${
                activeTab === 'resources'
                  ? 'border-b-2 border-blue-500 '
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              Resources
            </button>
          </nav>
        </div>

        {/* Tab Content Area */}
        <div className="p-6">
          <div className={`transition-opacity duration-300 ${extraLoading ? 'opacity-0' : 'opacity-100'}`}>
            {activeTab === 'forums' && (
              <UserForums user_id={profile?.user_id} />
            )}
            {activeTab === 'resources' && (
              <UserResources user_id={profile?.user_id} />
            )}
          </div>
        </div>
      </div>
    </div>

    {/* Modals remain the same */}
    {trackHistoryModalOpen && (
      <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
        <div className="bg-bme_white dark:bg-gray-800 rounded-lg max-w-xl w-full p-6 overflow-hidden h-[80vh]">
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
            className="absolute top-4 right-4 text-[35px] text-white text-2xl"
            onClick={closeModal}
          >
            &times;
          </button>
          <div className="md:absolute md:bottom-4 hidden md:left-1/2 md:transform md:-translate-x-1/2 md:flex md:space-x-4">
            <button
              onClick={() => handleZoom(0.2)}
              className="bg-bme_white dark:bg-gray-800 px-2 py-1 rounded shadow"
            >
              Zoom In +
            </button>
            <button
              onClick={() => handleZoom(-0.2)}
              className="bg-bme_white dark:bg-gray-800 px-2 py-1 rounded shadow"
            >
              Zoom Out -
            </button>
            <button
              onClick={() => resetbtn()}
              className="bg-bme_white dark:bg-gray-800 px-2 py-1 rounded shadow"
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
