
'use client'

import React, { useState, useLayoutEffect } from "react";
import { GrPowerReset } from "react-icons/gr";
import { useRouter } from "next/navigation";
import Loader from "@/app/components/Loader";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { FaShareAlt,FaShareSquare } from "react-icons/fa";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import apiClient from "@/app/utils/apiClient";
import { formatDate } from "@/app/utils/formatDate";
import JobProfileImage from "@/app/components/UI/JobProfileImage";
import Image from 'next/image';

const JobDetailsDup = ({ job, AllCompanyjobs, imageUrl }) => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
  const isLoggedIn = false; // replace with auth state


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





  const openModal = (imageUrl, fileKey) => {
    if (!imageUrl || !fileKey) {
      return
    }
    setModalImage(imageUrl);
    setModalOpen(true);
  };

  const getTimeAgo = (timestamp) => {
    if (!timestamp) return "Not Specified";

    const postedMs = timestamp * 1000;  // seconds → milliseconds
    const postedDate = new Date(postedMs);
    const now = new Date();

    const diffMs = now - postedDate;
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    // Seconds
    if (diffSeconds < 60) return "Just now";

    // Minutes
    if (diffMinutes < 60) return `${diffMinutes} min${diffMinutes > 1 ? "s" : ""} ago`;

    // Hours
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;

    // Days
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

    // Months
    if (diffMonths < 12)
      return `${diffMonths} month${diffMonths > 1 ? "s" : ""} ago`;

    // Years
    return `${diffYears} year${diffYears > 1 ? "s" : ""} ago`;
  };

const handleZoom = (increment) => {
    setZoomLevel(prevZoom => Math.min(Math.max(prevZoom + increment, 1), 3));
  };

  const handleMouseDown = (e) => {
  if (zoomLevel === 1) return; // prevent dragging at default zoom
  setIsDragging(true);
  setDragStart({ x: e.clientX, y: e.clientY });
};


  const handleMouseMove = (e) => {
  if (!isDragging || zoomLevel === 1) return;

  const deltaX = e.clientX - dragStart.x;
  const deltaY = e.clientY - dragStart.y;

  setImagePosition(prev => ({
    top: prev.top + deltaY,
    left: prev.left + deltaX
  }));

  // update start reference
  setDragStart({ x: e.clientX, y: e.clientY });
};


  const handleMouseUp = () => {
  setIsDragging(false);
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
    setIsDragging(false);
  };


 
  if (loading) {
    return <Loader />;
  }

  const SharePost = ({ item }) => {
   const postUrl =
  typeof window !== "undefined"
    ? `${window.location.origin}/publicPages/jobs/post/${item?.post_id}/${item?.job_title}/`
    : "";

    return (
       <div className="flex space-x-2 items-center justify-center">
        <FaShareSquare
          onClick={() => router.push("/login")}
          className="text-text_grey cursor-pointer w-5 h-5"
        />
      
        {isLoggedIn ? (
          <>
            <LinkedinShareButton url={postUrl} title={item?.title}>
              <LinkedinIcon size={22} round />
            </LinkedinShareButton>
      
            <FacebookShareButton url={postUrl} quote={item?.title}>
              <FacebookIcon size={22} round />
            </FacebookShareButton>
      
            <WhatsappShareButton url={postUrl} title={item?.title}>
              <WhatsappIcon size={20} round />
            </WhatsappShareButton>
      
            <TwitterShareButton url={postUrl} title={item?.title}>
              <TwitterIcon size={22} round />
            </TwitterShareButton>
          </>
        ) : (
          <>
            <LinkedinIcon size={22} round onClick={() => router.push("/login")} className="cursor-pointer"/>
            <FacebookIcon size={22} round onClick={() => router.push("/login")} className="cursor-pointer"/>
            <WhatsappIcon size={20} round onClick={() => router.push("/login")} className="cursor-pointer"/>
            <TwitterIcon size={22} round onClick={() => router.push("/login")} className="cursor-pointer"/>
          </>
        )}
      </div>
    );
  };

return (
<div className="min-h-screen bg-[#f5f5f5]">
  <div className="px-6 py-8">
    <div className="flex flex-col lg:flex-row gap-2">
     {/* Sidebar - Latest Jobs */}
      <div className="relative w-full lg:w-[32%] flex-shrink-0">
       <div
        id="scroll-indicator"
        className="absolute left-0 top-0 w-[3px] bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full transition-all duration-150"
        style={{ height: '40px' }}
      />
        {/* Latest Jobs Section */}
        <div className="bg-gray-100 sticky top-6 
          max-h-[calc(100vh-2rem)] overflow-y-auto border border-gray-200/60 
          direction-rtl custom-scrollbar">
          <div className="direction-ltr">
          
          {/* Jobs List */}
          <div>
            {AllCompanyjobs.map((item, index) => (
             <div
              key={item?.post_id}
              onClick={() => router.push(`/login`)}
              className="group relative"
            >
              {/* Hover BG */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

              <div className="relative bg-white px-2 py-2 border border-gray-200/40
                              hover:border-blue-300/30 hover:shadow-lg mb-1
                              transition-all duration-300 cursor-pointer">

                {/* ROW */}
                <div className="flex items-start gap-4">

                  <div className="w-20 h-20 flex-shrink-0 rounded border bg-white
                                  flex items-center justify-center overflow-hidden">
                    {item?.fileKey ? (
                      <Image
                        src={`https://d106w2wab326cr.cloudfront.net/${item.fileKey}`}
                        alt={item.company_name}
                        width={80}
                        height={80}
                        className="object-contain"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-100 flex items-center justify-center
                                      text-white font-bold text-4xl"
                        style={{
                            backgroundColor: "#e7f0fa",color: "#075cab"
                          }}>
                          {item?.company_name?.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">

                    {/* Job Title */}
                    <h3 className="font-bold text-gray-900 text-base leading-tight
                                  transition-colors
                                  line-clamp-2 mb-2">
                      {item?.job_title || "Untitled Position"}
                    </h3>

                    {/* Company + Category */}
                    <div className="flex gap-2 mb-2">
                      <span className="font-semibold text-xs
                                       ">
                        {item?.company_name || "Unknown Company"}
                      </span>
                    </div>

                    {/* Location */}
                    {item?.working_location && (
                      <div className="text-sm text-gray-600 font-medium">
                        {item.company_located_city}, {item.company_located_state}
                      </div>
                    )}
                  </div>

                  <div className="text-right text-xs text-gray-400 font-medium
                                  whitespace-nowrap">
                    {item?.job_post_created_on
                      ? getTimeAgo(item.job_post_created_on)
                      : "Recently"}
                  </div>
                </div>

                {/* Hover underline */}
                <div className="absolute bottom-0 left-0 w-0 h-0.5
                                bg-gradient-to-r from-[#2a94ce] to-[#023389]
                                group-hover:w-full transition-all duration-300" />
              </div>
            </div>

            ))}
          </div>
            </div>
          {/* Footer - Only show if there are jobs */}
          {AllCompanyjobs.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-200/60">
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  {AllCompanyjobs.length === 1 
                    ? 'Showing 1 opportunity' 
                    : `Showing ${AllCompanyjobs.length} fresh opportunities`
                  }
                </p>
              </div>
            </div>
          )}

          {/* Empty State */}
          {AllCompanyjobs.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No jobs available</h3>
              <p className="text-gray-500 text-sm">Check back later for new opportunities</p>
            </div>
          )}
        </div>
      </div>
      {/* Main Job Content */}
      <div className="w-full lg:w-[68%]">
        {!job ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center bg-white rounded-2xl shadow-md p-8 border border-gray-100">
            <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6 shadow-inner">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Job Not Available</h3>
            <p className="text-gray-500 mb-6 text-lg">This job post has been removed by the company.</p>
            <button 
              onClick={() => router.push('/user-dashboard/jobs')}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
            >
              Browse All Jobs
            </button>
          </div>
        ) : (
       <div className="bg-white shadow-lg overflow-hidden border border-gray-200">
  {/* Top Header Section */}
  <div className="flex flex-col sm:flex-row justify-between items-center p-6  border-gray-200 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50">
    <button
      onClick={() => router.back()}
      className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 hover:bg-white hover:border-gray-400 transition-all duration-200 font-medium shadow-sm hover:shadow-md bg-white"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Back to Jobs
    </button>

     <div className="relative group">
                  {/* Default Share Icon */}
                  <button aria-label="Share job" className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                    <svg
                      className="w-5 h-5 text-gray-600 dark:text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                      />
                    </svg>
                  </button>

                  {/* Hidden SharePost Component that appears on hover */}
                  <div className="absolute right-0 top-full mt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                    <SharePost item={job} />
                  </div>
                </div>
  </div>

  {/* Main Content */}
  <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 px-8 py-4 border-b border-gray-200">
    <div className="flex flex-col md:flex-row items-center gap-8">
      <div 
        className="cursor-pointer transform hover:scale-105 transition-transform duration-300"
        onClick={() => router.push('/login')}

      >
        <JobProfileImage
          fileKey={job.fileKey} 
          imageUrl={imageUrl} 
          name={job.company_name} 
          size={96} 
          fontSize={48} 
          className=" border-4 border-white shadow-xl" 
        />
      </div>
      
      <div className="text-center md:text-left flex-1">
        <h1 className="text-3xl md:text-3xl font-bold text-gray-900 mb-3">
          {job.job_title || "No Title"}
        </h1>
        <div 
          aria-label={`View ${job.company_name} company profile`}
          className="inline-flex flex-col items-center md:items-start cursor-pointer group"
          onClick={() => router.push('/login')}

        >
          <span className="text-xl font-semibold text-gray-800 hover:text-blue-600 transition-colors duration-200">
            {job.company_name || "N/A"}
          </span>
          <span className=" font-medium bg-blue-50 py-1 rounded-full text-sm mt-2">
            {job?.category}
          </span>
        </div>
      </div>
      
      {/* Apply Button - Header */}
        <div className="mt-6 md:mt-0">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#075acb] border border-[#075acb]  hover:bg-[#075acb] hover:text-white transition-all duration-300 font-medium shadow-md hover:shadow-lg"
              onClick={() => router.push('/login')}


            >
              Apply Now
            </button>
        </div>
    </div>
  </div>

  {/* Rest of your existing content remains the same */}
<div className="p-8">
  <div className="grid lg:grid-cols-2 gap-8 mb-8">
    {/* Left Column - Skills Required */}
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-3 text-lg">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          Skills Required
        </h3>
        <div className="space-y-4">
          <div className="bg-white p-4  border border-gray-200">
            <span className="font-semibold text-gray-700 block mb-2">Expertise</span>
            <p className="text-gray-700">{job.required_expertise || "Not Specified"}</p>
          </div>
          <div className="bg-white p-4  border border-gray-200">
            <span className="font-semibold text-gray-700 block mb-2">Specializations</span>
            <p className="text-gray-700">{job.speicializations_required || "Not Specified"}</p>
          </div>
          <div className="bg-white p-4 border border-gray-200">
            <span className="font-semibold text-gray-700 block mb-2">Languages</span>
            <p className="text-gray-700">{job.preferred_languages || "Not Specified"}</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-3 text-lg">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          Qualifications
        </h3>
        <p className="text-gray-700 leading-relaxed bg-white p-4 border border-gray-200">
          {job.required_qualifications || "Not Specified"}
        </p>
      </div>
    </div>

    {/* Right Column - Job Details */}
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-3 text-lg">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
            </svg>
          </div>
          Job Details
        </h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <span className="font-semibold text-gray-700">Industry Type</span>
            <span className="text-gray-900 font-medium">{job.industry_type || "Not Specified"}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <span className="font-semibold text-gray-700">Experience</span>
            <span className="text-gray-900 font-medium">{job.experience_required || "Not Specified"}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <span className="font-semibold text-gray-700">Location</span>
            <span className="text-gray-900 font-medium">{job.working_location || "Not Specified"}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="font-semibold text-gray-700">Package</span>
            <span className="text-gray-900 font-medium">{job.Package || "Not Specified"}</span>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-gray-100  p-6 border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-3 text-lg">
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          Posted On
        </h3>
        <div className="bg-white p-4  border border-gray-200">
          <p className="text-gray-700 font-medium text-lg">{formatDate(job.job_post_created_on) || "Not Specified"}</p>
        </div>
      </div>
    </div>
  </div>

  {/* Job Description */}
  {job.job_description && (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100  p-8 mb-8 border border-gray-200 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
        <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
          <svg className="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        Job Description
      </h3>
      <div className="prose max-w-none">
        <div className="bg-white p-6 border border-gray-200 shadow-inner">
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg">
            {job.job_description}
          </p>
        </div>
      </div>
    </div>
  )}
</div>
</div>
        )}
      </div>
    </div>
  </div>


  
  <CustomToastContainer />
</div>
);
};

export default JobDetailsDup;
