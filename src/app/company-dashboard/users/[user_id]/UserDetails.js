'use client'

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import UserForums from '@/app/components/Profile/UserForums';
import UserResources from '@/app/components/Profile/UserResources';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import { AuthContext } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useLayoutEffect, useState } from 'react';
import { GrPowerReset } from 'react-icons/gr';

const AdminUserDetails = ({ profile, imgurl }) => {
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
  const user_type = profile?.user_type
  const gender = profile?.gender

  const [loading, setLoading] = useState(true);
  const [extraLoading, setExtraLoading] = useState(true);

  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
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

  useEffect(() => {
    if (typeof imgurl == "string") {
      setImgUrl(imgurl)
    } else {
      setImgUrl(setDefaultImage(user_type, gender, user.fileKey))
    }
  }, [imgurl])

  useEffect(() => {
    setTimeout(() => {
      setLoading(false)
    }, 1000);
  }, [profile])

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
const InfoRow = ({ label, value, icon }) => (
  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
    <span className="text-gray-600 dark:text-gray-400 font-medium">{label}</span>
    <span className="text-gray-900 dark:text-white font-semibold text-right">
      {value || 'Not specified'}
    </span>
  </div>
);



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
        <button onClick={() => router.push('/company-dashboard/')} className='custom-btn'>Home</button>
      </div>
    );
  }

  return (
<div className='bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/20 min-h-screen p-4 transition-colors duration-300'>
  <div className="max-w-6xl mx-auto">
    {/* Enhanced Header Section */}
    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100/80 dark:border-gray-700/80 p-8 mb-8 backdrop-blur-sm bg-white/95 dark:bg-gray-800/95 transition-colors duration-300">
      <div className="flex flex-col md:flex-row items-center gap-8">
        {/* Enhanced Profile Image */}
        <div className="relative group">
          <div 
            className="relative cursor-pointer transition-all duration-500 hover:scale-105"
            onClick={() => openModal(imgurls, profile.fileKey)}
          >
            <div className="relative">
              <UserProfileImage
                fileKey={profile.fileKey}
                imageUrl={imgurls}
                name={profile.first_name}
                size={140}
                fontSize={56}
                className="ring-4 ring-white dark:ring-gray-800 shadow-2xl rounded-3xl transition-all duration-300 group-hover:ring-blue-100 dark:group-hover:ring-blue-900"
              />
              {/* Online Status Indicator */}

            </div>

          </div>
          
          {/* Enhanced View Icon */}

        </div>
        
        {/* Enhanced User Info */}
        <div className="flex-1 text-center md:text-left">
          <div className="mb-6">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
                {profile?.first_name} {profile?.last_name}
              </h1>
              {/* Verification Badge */}
              <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-full transition-colors duration-300">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            
            {/* Enhanced Profile Badge */}
            <div className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 px-4 py-3 rounded-2xl border border-blue-200/60 dark:border-blue-700/60 shadow-sm transition-colors duration-300">
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {profile?.select_your_profile}
              </span>
            </div>
          </div>
          
          {/* Enhanced Contact Info */}
          <div className="flex flex-wrap gap-6 justify-center md:justify-start">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-xl group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-colors duration-200">
                <svg className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <span className="text-gray-700 dark:text-gray-300 font-medium">{profile?.gender || 'Not specified'}</span>
            </div>
            
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-xl group-hover:bg-green-100 dark:group-hover:bg-green-900/30 transition-colors duration-200">
                <svg className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-green-600 dark:group-hover:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-gray-700 dark:text-gray-300 font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
                {profile?.user_email_id.replace(/(.{2}).+(@.+)/, "$1****$2")}
              </span>
            </div>

      
          </div>
        </div>
      </div>
    </div>

    {/* Enhanced Information Grid */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Personal Information Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 hover:shadow-md transition-all duration-300">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl transition-colors duration-300">
            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h3>
        </div>
        <div className="space-y-4">
          <InfoRow label="Gender" value={profile?.gender} />

        </div>
      </div>

      {/* Academic Background Card */}
      {profile?.college && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 hover:shadow-md transition-all duration-300">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-xl transition-colors duration-300">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Academic Background</h3>
          </div>
          <div className="space-y-4">
            <InfoRow label="Institute / Company" value={profile?.college} />

          </div>
        </div>
      )}

      {/* Location Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 hover:shadow-md transition-all duration-300">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-xl transition-colors duration-300">
            <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Location</h3>
        </div>
        <div className="space-y-4">
          <InfoRow label="City" value={profile?.city} />
          <InfoRow label="State" value={profile?.state} />

        </div>
      </div>
    </div>

    {/* Stats Overview */}
 

    {/* Content Section */}
    <div className={`transition-all duration-500 ${loading ? 'opacity-0 min-h-[600px]' : 'opacity-100'}`}>
      <UserForums user_id={profile?.user_id} />
      <UserResources user_id={profile?.user_id} />

      {/* Enhanced Action Button */}
      <div className="flex justify-center mt-12">
        <button
          onClick={() => router.back()}
          className="group flex items-center gap-3 px-8 py-4 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-xl hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300 font-semibold hover:-translate-y-0.5"
        >
          <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Previous
        </button>
      </div>
    </div>

    {/* Enhanced Modal */}
    {isModalOpen && (
      <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
        <div className="relative bg-white dark:bg-gray-800 rounded-3xl max-w-6xl w-full max-h-[95vh] overflow-hidden shadow-2xl transition-colors duration-300">
          <div className="relative">
            <img
              src={modalImage || setDefaultImage(user_type, gender, user.fileKey)}
              alt="Enlarged view"
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              style={{
                transform: `scale(${zoomLevel})`,
                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                width: '100%',
                height: '75vh',
                objectFit: 'contain',
              }}
              className="cursor-grab active:cursor-grabbing select-none"
              onMouseDown={handleMouseDown}
            />
            
            {/* Enhanced Close Button */}
            <button
              className="absolute top-6 right-6 bg-white/95 dark:bg-gray-800/95 hover:bg-white dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full p-3 shadow-2xl transition-all duration-200 hover:scale-110 hover:rotate-90"
              onClick={closeModal}
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            {/* Enhanced Controls */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-3 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-2xl p-4 shadow-2xl border border-gray-100 dark:border-gray-700 transition-colors duration-300">
              <button
                onClick={() => handleZoom(0.2)}
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium hover:scale-105"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Zoom In
              </button>
              <button
                onClick={() => handleZoom(-0.2)}
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-200 font-medium hover:scale-105"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
                Zoom Out
              </button>
              <button
                onClick={resetbtn}
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-200 font-medium hover:scale-105"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reset
              </button>
            </div>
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
