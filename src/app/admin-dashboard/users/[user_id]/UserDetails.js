'use client'

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import UserForums from '@/app/components/Profile/UserForums';
import UserResources from '@/app/components/Profile/UserResources';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import { AuthContext } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useLayoutEffect, useState } from 'react';
import UserSessionHistoryTrack from '@/app/components/userSession/UserSessionHistoryTrack';
import { formatDate } from '@/app/utils/formatDate';
import apiClient from '@/app/utils/apiClient';

import { GrPowerReset } from 'react-icons/gr';
import MyJobsApplied from '@/app/user-dashboard/jobs/my-applied-jobs/my-applied-jobs';


const AdminUserDetails = ({ profile, imgurl, user_id }) => {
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
  const [activeTab, setActiveTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const [extraLoading, setExtraLoading] = useState(true);
  const [trackHistoryModalOpen, setTrackHistoryModalOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
  const [imgurls, setImgUrl] = useState()
  const [hasJobProfile, setHasJobProfile] = useState(false);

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

  // track history modal
  const openTrackHistoryModal = (data) => {
    setTrackHistoryModalOpen(true);
  }


  useEffect(() => {
    setTimeout(() => {
      setLoading(false)
    }, 1000);
  }, [profile])

  useEffect(() => {
  const checkJobProfile = async () => {
    if (!profile?.user_id) return;

    try {
      const res = await apiClient.post('/getJobProfiles', {
        command: 'getJobProfiles',
        user_id: profile.user_id,
      });

      if (res?.data?.response?.length > 0) {
        console.log(res.data.response);

        setHasJobProfile(true);
      } else {
        setHasJobProfile(false);
      }
    } catch (err) {
      console.error("Job profile check failed:", err);
      setHasJobProfile(false);
    }
  };

  checkJobProfile();
}, [profile]);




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

  const navigateToJobProfile = () => {
  sessionStorage.setItem(
    "selected_job_seeker",
    JSON.stringify({ user_id: profile.user_id })
  );

  router.push(
    `/admin-dashboard/job-seekers/${encodeURIComponent(profile.user_id)}`
  );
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
    <div className='bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/20 transition-colors duration-300'>
      <div className="w-full">

        <div className="bg-white dark:bg-gray-800
              w-full max-w-[1600px] mx-auto
              overflow-hidden transition-colors duration-300
              min-h-[calc(100vh-64px)]
              relative">
          <div className="flex flex-col lg:flex-row ">
            <div className="hidden lg:block absolute top-0 bottom-0 left-[35%] w-px bg-gray-300" />

            {/* Left Column - 35% - Profile Information */}
            <div className="w-full lg:w-[35%] p-6 border-b lg:border-b-0 border-gray-200 dark:border-gray-700">
              <button
                onClick={() => router.back()}
                className="mb-6 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Back</span>
              </button>

              {/* Profile Header Section */}
              <div className="flex flex-col items-center gap-6 pt-6">
                {/* Profile Image */}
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
                        size={120}
                        fontSize={48}
                        className="ring-4 ring-white dark:ring-gray-800 shadow-2xl rounded-3xl transition-all duration-300 group-hover:ring-blue-100 dark:group-hover:ring-blue-900"
                      />
                    </div>
                  </div>
                </div>

                {/* User Info */}
                <div className="flex-1 w-full text-center ">
                  <div>
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <h1 className="text-2xl font-bold text-gray-900 dark:text-white bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
                        {profile?.first_name} {profile?.last_name}
                      </h1>
                    </div>

                    {/* Profile Badge */}
                    <div className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 px-4 py-2 rounded-2xl border border-blue-200/60 dark:border-blue-700/60 shadow-sm transition-colors duration-300 mb-4">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {profile?.select_your_profile}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

             {hasJobProfile && (
  <div style={{position:"relative",left:"120px"}} className=' p-1 px-2 mb-2 transition-colors duration-300'>
    <div className="flex items-center  py-2 ">
      
      <span className="text-gray-900 ml-2 dark:text-white font-semibold ">
        <button
          onClick={navigateToJobProfile}
          className="custom-btn hover:bg-bme_blue hover:text-white transition-colors duration-200"
        >
          See Job Profile
        </button>
      </span>

    </div>
  </div>
)}




              {/* Profile Details Sections */}
              <div className='bg-gray-50 dark:bg-gray-700 rounded-lg p-5 transition-colors duration-300 '>
                <div>
                  <div className="pl-3 py-1">
                    <InfoRow label="Gmail :" value={profile?.user_email_id} />
                    {/* Add more personal info fields here */}
                  </div>
                </div>
                <div>
                  <div className="pl-3 py-1">
                    <InfoRow label="Gender :" value={profile?.gender} />
                    {/* Add more personal info fields here */}
                  </div>
                </div>

                {/* Academic Background Section */}
                {profile?.college && (
                  <div>
                    <div className="pl-3 py-1">
                      <InfoRow label="Institute / Company :" value={profile?.college} />
                    </div>
                  </div>
                )}
                <div>
                  <div className="pl-3 py-1">
                    <InfoRow label="Category :" value={profile?.category} />
                    {/* Add more personal info fields here */}
                  </div>
                </div>
                {/* Location Section */}
                <div>
                  <div className="pl-3 py-1">
                    <InfoRow label="City :" value={profile?.city} />
                  </div>
                </div>
                <div>
                  <div className="pl-3 py-1">
                    <InfoRow label="State :" value={profile?.state} />
                  </div>
                </div>
                <div>
                
                  <div className="pl-3 py-1">
                    <InfoRow label="Contact :" value={profile?.user_phone_number || 'Not specified'} />
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-5 mt-4 transition-colors duration-300">
                  <div >
                    <div className="pl-3 py-1">
                      <InfoRow label="User Created :" value={formatDate(profile?.user_created_on || 'Not specified')} />
                    </div>
                  </div>
                  <div>
                    <div className="pl-3 py-1">
                      <InfoRow label="Subscription Plan :" value={profile?.subscription_plan || 'Not specified'} />
                    </div>
                  </div>
                  <div>
                    <div className="pl-3 py-1">
                      <InfoRow label="Subscription Expires :" value={formatDate(profile?.subscription_expires_on || 'Not specified')} />
                    </div>
                  </div>
                  <div className="pl-3 py-1">
                    {/* Label + Value row */}
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">
                        Last visited on :
                      </span>

                      <div className="text-right">
                        <div className="text-gray-900 dark:text-white font-semibold">
                          {profile?.last_seen
                            ? formatDate(profile?.last_seen)
                            : profile?.user_created_on
                              ? formatDate(profile?.user_created_on)
                              : "Not specified"}
                        </div>

                        {/* Track history BELOW value */}
                        <div
                          onClick={openTrackHistoryModal}
                          className="text-sm text-bme_blue cursor-pointer hover:underline"
                        >
                          Track history
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

            </div>

            {/* Right Column - 65% - Content Section */}
            <div className="w-full lg:w-[65%]">
              <div className={`transition-all duration-500 ${loading ? 'opacity-0 min-h-[600px]' : 'opacity-100'}`}>

                {/* Navigation Tabs - "Posts" and "Resources" */}
                <div>
                  <div className="flex space-x-1">
                    <button
                      className={`flex flex-col items-center  px-4 py-3 transition-all duration-200 group relative 
                      ${activeTab === 'posts'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      onClick={() => setActiveTab('posts')}
                    >
                      <span className="font-medium px-6 text-md">Posts</span>
                      {activeTab === 'posts' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
                      )}
                    </button>

                    <button
                      className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative 
                      ${activeTab === 'resources'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      onClick={() => setActiveTab('resources')}
                    >
                      <span className="font-medium px-6 text-md">Resources</span>
                      {activeTab === 'resources' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
                      )}
                    </button>
                    <button
  className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative 
  ${activeTab === 'appliedJobs'
      ? 'text-blue-600 dark:text-blue-400'
      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
    }`}
  onClick={() => setActiveTab('appliedJobs')}
>
  <span className="font-medium px-6 text-md">Applied Jobs</span>
  {activeTab === 'appliedJobs' && (
    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
  )}
</button>

                  </div>
                  <div className="h-px bg-gray-200 dark:bg-gray-700 -mt-px"></div>
                </div>

                {/* Content Area */}
                <div className="min-h-[500px] ">
                  {activeTab === 'posts' && (
                    <UserForums user_id={profile?.user_id} />
                  )}

                  {activeTab === 'resources' && (
                    <UserResources user_id={profile?.user_id} />
                  )}

                  {activeTab === 'appliedJobs' && (
                    <MyJobsApplied user_id={profile?.user_id} />
                  )}

                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal with API-fetched data */}
        {trackHistoryModalOpen && (
          <div className="fixed  inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
            <div className="bg-bme_white rounded-lg max-w-xl w-full p-6 overflow-hidden h-[80vh]">
              <UserSessionHistoryTrack setTrackHistoryModalOpen={setTrackHistoryModalOpen} user_id={profile?.user_id} />
            </div>
          </div>
        )}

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
