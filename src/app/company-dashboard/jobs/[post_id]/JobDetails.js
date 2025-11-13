

'use client'

import React, { useState, useContext, useEffect, useLayoutEffect } from "react";
import { GrPowerReset } from "react-icons/gr";
import { AuthContext } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import Loader from "@/app/components/Loader";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { FaShareAlt } from "react-icons/fa";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import apiClient from "@/app/utils/apiClient";
import { formatDate } from "@/app/utils/formatDate";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import { FaBriefcase } from "react-icons/fa6";


const JobDetails = ({ job, AllCompanyjobs, imageUrl }) => {
  const { user } = useContext(AuthContext);
  const router = useRouter()

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const user_id = user?.user_id || user?.company_id
  const user_type = user?.user_type || user?.user_type
  const [loading, setLoading] = useState(false)

  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
  const [appliedJobs, setAppliedJobs] = useState([]);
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

 

  if (loading) {
    return <Loader />
  }


  // preview zoom in out starts here ✅

  const getUserAppliedJob = (post_id) => {
    if (AllCompanyjobs && AllCompanyjobs?.length > 0) {
      const job = AllCompanyjobs.find((job) => job?.post_id === post_id);
      setAppliedJobs((prevJobs) => [...prevJobs, job?.post_id]);
    }
  };

  const fetchAppliedJobs = async () => {
    try {
      const response = await apiClient.post(
        '/getUsersAppliedJobs',
        {
          command: 'getUsersAppliedJobs',
          user_id: user_id,
        }
      );
      if (response.data.status === 'success' && response.data.response?.length > 0) {
        const applied_jobs = response.data.response;
        if (applied_jobs?.length > 0) {
          applied_jobs?.map((appliedJob) => {
            getUserAppliedJob(appliedJob.post_id);
          });
        }
      }
    } catch (error) {
      console.error('Error fetching applied jobs', error);
    }
  };

  useEffect(() => {
    if (user_id) {
      fetchAppliedJobs();
    }
  }, [user_id]);

  const openModal = (imageUrl, fileKey) => {
    if (!imageUrl || !fileKey) {
      return
    }
    setModalImage(imageUrl);
    setModalOpen(true);
  };

const handleMouseDown = (e) => {
  e.preventDefault();
  setIsDragging(true);
  setDragStart({
    x: e.clientX - imagePosition.left,
    y: e.clientY - imagePosition.top
  });
};

const handleMouseMove = (e) => {
  if (!isDragging) return;
  
  const newX = e.clientX - dragStart.x;
  const newY = e.clientY - dragStart.y;
  
  // Calculate maximum drag limits based on zoom level
  const maxDrag = (zoomLevel - 1) * 50; // Adjust this multiplier as needed
  
  setImagePosition({
    left: Math.min(Math.max(newX, -maxDrag), maxDrag),
    top: Math.min(Math.max(newY, -maxDrag), maxDrag)
  });
};

const handleMouseUp = () => {
  setIsDragging(false);
};

const handleZoom = (increment) => {
  setZoomLevel(prevZoom => {
    const newZoom = Math.min(Math.max(prevZoom + increment, 1), 3);
    // Reset position when zooming to 1
    if (newZoom === 1) {
      setImagePosition({ top: 0, left: 0 });
    }
    return newZoom;
  });
};

const resetbtn = () => {
  setZoomLevel(1);
  setImagePosition({ top: 0, left: 0 });
  setIsDragging(false);
};

const closeModal = () => {
  setModalOpen(false);
  setModalImage('');
  setZoomLevel(1);
  setImagePosition({ top: 0, left: 0 });
  setIsDragging(false);
};

  const applyForJob = async (job) => {
    if (!user) {
      toast.error("Please log in to apply for the job.");
      return;
    }
    let res
    try {
      res = await apiClient.post("/applyJobs", {
        command: "applyJobs",
        company_id: job.company_id,
        user_id: user.user_id,
        post_id: job.post_id,
      });
      if (res.data.status === "success") {
        setAppliedJobs((prev) => [...prev, job.post_id]);
        toast.success("Job application successful!");
      }
      if (res.data.errorMessage === "Job profile doesn't exist. Create one before applying for a job.") {
        toast.error(
          <div className="flex items-start justify-start flex-col space-y-3">
            <span>{res.data.errorMessage}</span>
            <button
              onClick={navigateToCreateProfile}
              className="custom-btn"
            >
              Create Job Profile
            </button>
          </div>
        );
      } else {
        toast.error(res.data.errorMessage);
      }
    } catch (error) {
      if (res.data.errorMessage === "Job profile doesn't exist. Create one before applying for a job.") {
        toast.error(
          <div className="flex items-start justify-start flex-col space-y-3">
            <span>{res.data.errorMessage}</span>
            <button
              onClick={navigateToCreateProfile}
              className="custom-btn"
            >
              Create Job Profile
            </button>
          </div>
        );
      } else {
        toast.error(res.data.errorMessage);
      }
    }
  };

  const handleRevoke = async (job) => {

    const userConfirmed = window.confirm("Are you sure you want to revoke this job? ")
    if (!userConfirmed) return
    try {
      const response = await apiClient.post(
        '/revokeJobs',
        {
          command: 'revokeJobs',
          company_id: job.company_id,
          user_id: user.user_id,
          post_id: job.post_id,
        }
      );
      if (response.data.status === 'success') {
        setAppliedJobs((prevJobs) =>
          prevJobs.filter((post_id) => post_id !== job.post_id)
        );
        toast.success('Job Revoked. The application has been successfully revoked!');
      } else {
        toast.error(`Failed to revoke job: ${response.data.status_message}`);
      }
    } catch (error) {
      toast.error(`Error revoking job: ${error.message}`);
    }
  };


  const navigateToCompanyDetails = (company_id) => {

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/company/${company_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/company/${company_id}`)
      } else {
        return router.push(`/admin-dashboard/company/${company_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };
  const navigateToJobDetails = (post_id) => {
 
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/jobs/${post_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/jobs/${post_id}`)
      } else {
        return router.push(`/admin-dashboard/jobs/${post_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const handleNavigateToHome = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/`)
      } else {
        return router.push(`/admin-dashboard/`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  if (loading) {
    return <Loader />;
  }

  const SharePost = ({ item }) => {
   const postUrl = `${window.location.origin}/jobs/post/${item?.post_id}`;

    return (
      <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">Share:</span>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              navigator.clipboard.writeText(postUrl).then(() => {
                toast.success("Link copied to clipboard!");
              }).catch((error) => {
                console.error("Failed to copy link: ", error);
                toast.error("Failed to copy link");
              });
            }}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full transition-colors"
            title="Copy link"
          >
            <FaShareAlt className="w-4 h-4" />
          </button>
          
          <LinkedinShareButton url={postUrl} title={item?.title}>
            <div className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full transition-colors">
              <LinkedinIcon size={20} round />
            </div>
          </LinkedinShareButton>
          
          <FacebookShareButton url={postUrl} quote={item?.title}>
            <div className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full transition-colors">
              <FacebookIcon size={20} round />
            </div>
          </FacebookShareButton>
          
          <WhatsappShareButton url={postUrl} title={item?.title}>
            <div className="p-2 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-full transition-colors">
              <WhatsappIcon size={20} round />
            </div>
          </WhatsappShareButton>
          
          <TwitterShareButton url={postUrl} title={item?.title}>
            <div className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full transition-colors">
              <TwitterIcon size={20} round />
            </div>
          </TwitterShareButton>
        </div>
      </div>
    );
  };
// const SharePost = ({ item }) => {
//   const postUrl = `${window.location.origin}/jobs/post/${item?.post_id}`;

//   return (
//     <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
//       <span className="text-sm font-medium text-gray-700">Share this job:</span>
      
//       <div className="flex items-center gap-2">
//         <button
//           onClick={() => {
//             navigator.clipboard.writeText(postUrl).then(() => {
//               toast.success("Job link copied to clipboard!");
//             }).catch((error) => {
//               console.error("Failed to copy link: ", error);
//               toast.error("Failed to copy link");
//             });
//           }}
//           className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
//           title="Copy job link"
//         >
//           <FaShareAlt className="w-4 h-4" />
//         </button>
        
//         <LinkedinShareButton url={postUrl} title={item?.title}>
//           <div className="p-2 hover:bg-blue-50 rounded-full transition-colors">
//             <LinkedinIcon size={20} round />
//           </div>
//         </LinkedinShareButton>
        
//         <FacebookShareButton url={postUrl} quote={item?.title}>
//           <div className="p-2 hover:bg-blue-50 rounded-full transition-colors">
//             <FacebookIcon size={20} round />
//           </div>
//         </FacebookShareButton>
        
//         <WhatsappShareButton url={postUrl} title={item?.title}>
//           <div className="p-2 hover:bg-green-50 rounded-full transition-colors">
//             <WhatsappIcon size={20} round />
//           </div>
//         </WhatsappShareButton>
        
//         <TwitterShareButton url={postUrl} title={item?.title}>
//           <div className="p-2 hover:bg-blue-50 rounded-full transition-colors">
//             <TwitterIcon size={20} round />
//           </div>
//         </TwitterShareButton>
//       </div>
//     </div>
//   );
// };

return (
<div className="min-h-screen bg-bme_grey dark:bg-gray-900 transition-colors duration-300">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Main Job Content */}
      <div className="lg:flex-1">
        {/* Mobile Auth Section */}
        <div className="lg:hidden bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6 mb-6 text-center border border-gray-100 dark:border-gray-700 transition-colors duration-300">
          {!user_id && (
            <>
              <img
                src={'/assets/images/logo-removebg-preview.png'}
                alt="BME Bharat Logo"
                onClick={(e) => {
                  e.stopPropagation()
                  handleNavigateToHome()
                }}
                onContextMenu={(e) => e.preventDefault()}
                className="mx-auto mb-4 h-20 w-auto cursor-pointer transform hover:scale-105 transition-transform"
              />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">New to BME Bharat?</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">Sign up to apply for this job and explore more opportunities.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button 
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                  onClick={() => router.push('/login')}
                >
                  Sign In
                </button>
                <button 
                  className="px-6 py-3 border-2 border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all duration-200 font-medium"
                  onClick={() => router.push('/profile-type')}
                >
                  Sign Up
                </button>
              </div>
            </>
          )}
        </div>

        {!job ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center bg-white dark:bg-gray-800 rounded-2xl shadow-md p-8 border border-gray-100 dark:border-gray-700 transition-colors duration-300">
            <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center mb-6 shadow-inner">
              <svg className="w-10 h-10 text-gray-400 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Job Not Available</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-lg">This job post has been removed by the company.</p>
            <button 
              onClick={() => router.push('/user-dashboard/jobs')}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
            >
              Browse All Jobs
            </button>
          </div>
        ) : (
       <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 transition-colors duration-300">
  {/* Top Header Section */}
  <div className="flex flex-col sm:flex-row gap-4 justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-800 transition-colors duration-300">
    <button
      onClick={() => router.back()}
      className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-white dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-all duration-200 font-medium shadow-sm hover:shadow-md bg-white dark:bg-gray-800"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Back to Jobs
    </button>

    <div className="flex items-center gap-4">
      <SharePost item={job} />
    </div>
  </div>

  {/* Main Content */}
  <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-800 px-8 py-10 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
    <div className="flex flex-col md:flex-row items-center gap-8">
      <div 
        className="cursor-pointer transform hover:scale-105 transition-transform duration-300"
        onClick={() => openModal(imageUrl, job.fileKey)}
      >
        <UserProfileImage 
          fileKey={job.fileKey} 
          imageUrl={imageUrl} 
          name={job.company_name} 
          size={120} 
          fontSize={48} 
          className="rounded-2xl border-4 border-white dark:border-gray-800 shadow-xl" 
        />
      </div>
      
      <div className="text-center md:text-left flex-1">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {job.job_title || "No Title"}
        </h1>
        <div 
          className="inline-flex flex-col items-center md:items-start cursor-pointer group"
          onClick={(e) => {
            e.stopPropagation()
            navigateToCompanyDetails(job.company_id)
          }}
        >
          <span className="text-2xl font-semibold text-gray-800 dark:text-gray-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
            {job.company_name || "N/A"}
          </span>
          <span className="text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full text-sm mt-2">
            {job?.category}
          </span>
        </div>
      </div>
      
      {/* Apply Button - Header */}
      {(!user || user?.user_type === "users") && (
        <div className="mt-6 md:mt-0">
          {appliedJobs?.includes(job.post_id) ? (
            <button
              type="button"
              className="px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              onClick={(e) => {
                e.stopPropagation();
                handleRevoke(job);
              }}
            >
              Revoke Application
            </button>
          ) : (
            <button
              type="button"
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              onClick={(e) => {
                e.stopPropagation();
                applyForJob(job);
              }}
            >
              Apply Now
            </button>
          )}
        </div>
      )}
    </div>
  </div>

  {/* Rest of your existing content with dark mode */}
<div className="p-8">
  <div className="grid lg:grid-cols-2 gap-8 mb-8">
    {/* Left Column - Skills Required */}
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-6 border border-gray-200 dark:border-gray-600 shadow-sm transition-colors duration-300">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-3 text-lg">
          <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          Skills Required
        </h3>
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-600 transition-colors duration-300">
            <span className="font-semibold text-gray-700 dark:text-gray-300 block mb-2">Expertise</span>
            <p className="text-gray-700 dark:text-gray-300">{job.required_expertise || "Not Specified"}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-600 transition-colors duration-300">
            <span className="font-semibold text-gray-700 dark:text-gray-300 block mb-2">Specializations</span>
            <p className="text-gray-700 dark:text-gray-300">{job.speicializations_required || "Not Specified"}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-600 transition-colors duration-300">
            <span className="font-semibold text-gray-700 dark:text-gray-300 block mb-2">Languages</span>
            <p className="text-gray-700 dark:text-gray-300">{job.preferred_languages || "Not Specified"}</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-6 border border-gray-200 dark:border-gray-600 shadow-sm transition-colors duration-300">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-3 text-lg">
          <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          Qualifications
        </h3>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-600 transition-colors duration-300">
          {job.required_qualifications || "Not Specified"}
        </p>
      </div>
    </div>

    {/* Right Column - Job Details */}
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-6 border border-gray-200 dark:border-gray-600 shadow-sm transition-colors duration-300">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-3 text-lg">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
            </svg>
          </div>
          Job Details
        </h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
            <span className="font-semibold text-gray-700 dark:text-gray-300">Industry Type</span>
            <span className="text-gray-900 dark:text-white font-medium">{job.industry_type || "Not Specified"}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
            <span className="font-semibold text-gray-700 dark:text-gray-300">Experience</span>
            <span className="text-gray-900 dark:text-white font-medium">{job.experience_required || "Not Specified"}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
            <span className="font-semibold text-gray-700 dark:text-gray-300">Location</span>
            <span className="text-gray-900 dark:text-white font-medium">{job.working_location || "Not Specified"}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="font-semibold text-gray-700 dark:text-gray-300">Package</span>
            <span className="text-gray-900 dark:text-white font-medium">{job.Package || "Not Specified"}</span>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-6 border border-gray-200 dark:border-gray-600 shadow-sm transition-colors duration-300">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-3 text-lg">
          <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          Posted On
        </h3>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-600 transition-colors duration-300">
          <p className="text-gray-700 dark:text-gray-300 font-medium text-lg">{formatDate(job.job_post_created_on) || "Not Specified"}</p>
        </div>
      </div>
    </div>
  </div>

  {/* Job Description */}
  {job.job_description && (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-8 mb-8 border border-gray-200 dark:border-gray-600 shadow-sm transition-colors duration-300">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
        <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
          <svg className="w-7 h-7 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        Job Description
      </h3>
      <div className="prose max-w-none">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-600 shadow-inner transition-colors duration-300">
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap text-lg">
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

      {/* Sidebar - Latest Jobs */}
<div className="lg:w-96 flex-shrink-0">
  {/* Latest Jobs Section */}
  <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-3xl shadow-xl p-6 sticky top-6 max-h-[calc(100vh-2rem)] overflow-y-auto border border-gray-200/60 dark:border-gray-600 transition-colors duration-300">
    {/* Header */}
    <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200/60 dark:border-gray-600">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
          <FaBriefcase className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Latest Jobs</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Fresh opportunities</p>
        </div>
      </div>
    </div>
    
    {/* Jobs List */}
    <div className="space-y-4">
      {AllCompanyjobs.map((item, index) => (
        <div 
          key={item?.post_id} 
          onClick={() => navigateToJobDetails(item?.post_id)} 
          className="group relative overflow-hidden"
        >
          {/* Background Glow Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          
          <div className="relative bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200/80 dark:border-gray-600 hover:border-blue-300/30 dark:hover:border-blue-500/30 hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-0.5">
            {/* Top Badge */}
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                {item?.job_post_created_on ? formatDate(item.job_post_created_on) : 'Recently'}
              </div>
            </div>

            <div className="flex items-start gap-3">
              {/* Job Content */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200 line-clamp-2 mb-2">
                  {item?.job_title || 'Untitled Position'}
                </h3>
                
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-blue-600 dark:text-blue-400 font-semibold text-xs bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-lg">
                    {item?.company_name || 'Unknown Company'}
                  </span>
                  {item?.category && (
                    <span className="text-gray-600 dark:text-gray-300 text-xs font-medium bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-lg">
                      {item.category}
                    </span>
                  )}
                </div>

                {/* Job Description */}
                {item?.job_description && (
                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed line-clamp-2 mb-3">
                    {item.job_description}
                  </p>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                  {item?.Package && (
                    <div className="text-gray-500 dark:text-gray-400 text-sm font-semibold">
                      {item.Package}
                    </div>
                  )}
                  
                  <div className="text-blue-600 dark:text-blue-400 text-xs font-semibold bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 px-3 py-1.5 rounded-lg transition-colors duration-200 border border-blue-200/50 dark:border-blue-700/50">
                    →
                  </div>
                </div>
              </div>
            </div>

            {/* Reduced thickness hover effect line */}
            <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400 group-hover:w-full transition-all duration-300 rounded-full"></div>
          </div>
        </div>
      ))}
    </div>

    {/* Footer - Only show if there are jobs */}
    {AllCompanyjobs.length > 0 && (
      <div className="mt-6 pt-4 border-t border-gray-200/60 dark:border-gray-600">
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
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
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-gray-400 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No jobs available</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Check back later for new opportunities</p>
      </div>
    )}
  </div>
</div>
    </div>
  </div>

  {/* Image Modal */}
  {isModalOpen && (
    <div
      className="fixed inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center z-50 p-4"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Image Container with fixed size */}
      <div 
        className="relative border-2 border-gray-400 rounded-2xl shadow-2xl"
        style={{
          width: '90vw',
          height: '80vh',
          maxWidth: '1200px',
          maxHeight: '800px'
        }}
      >
        {/* Wrapper div for the image that will handle the panning */}
        <div
          className="w-full h-full overflow-hidden rounded-2xl"
          style={{
            cursor: isDragging ? 'grabbing' : 'grab',
          }}
        >
          <img
            src={modalImage}
            alt="Enlarged company logo"
            onMouseDown={handleMouseDown}
            onDragStart={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
            style={{
              transform: `scale(${zoomLevel}) translate(${imagePosition.left}px, ${imagePosition.top}px)`,
              transition: isDragging ? 'none' : 'transform 0.3s',
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transformOrigin: 'center center',
            }}
          />
        </div>
        
        {/* Close button inside image container */}
        <button 
          className="absolute top-4 right-4 w-12 h-12 bg-black bg-opacity-60 text-white rounded-full flex items-center justify-center hover:bg-opacity-80 transition-all duration-200 z-10 shadow-lg hover:scale-110" 
          onClick={closeModal}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      {/* Controls outside the image container */}
      <div className="mt-8 flex gap-4 flex-wrap justify-center">
        <button 
          onClick={() => handleZoom(0.2)} 
          className="px-6 py-3 bg-white text-gray-800 rounded-xl shadow-lg hover:bg-gray-100 transition-all duration-200 font-semibold hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Zoom In
        </button>
        <button 
          onClick={() => handleZoom(-0.2)} 
          className="px-6 py-3 bg-white text-gray-800 rounded-xl shadow-lg hover:bg-gray-100 transition-all duration-200 font-semibold hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
          </svg>
          Zoom Out
        </button>
        <button 
          onClick={resetbtn} 
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Reset
        </button>
      </div>
    </div>
  )}
  
  <CustomToastContainer />
</div>
);
};

export default JobDetails;
