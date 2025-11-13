'use client'
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { Rss } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useState } from 'react';
import { ImCross } from 'react-icons/im';
import { IoAttachSharp } from 'react-icons/io5';
import { TiInfo } from 'react-icons/ti';

const CompanyGetJobseekerDetails = ({ imageUrl, posts }) => {
  const { user } = useContext(AuthContext)
  const router = useRouter();
  console.log("imageUrl",imageUrl)
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }


  const user_id = user.company_id

  const [loading, setLoading] = useState(false)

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
      return "/assets/images/male-defaultImage.jpg";
    }
  };


  // if (!posts) {
  //   return (
  //     <div className="flex flex-col items-center justify-center mt-10 gap-2">
  //       <p className='m-0 text-[16px]'>Job seeker details not available.</p>
  //       <button onClick={() => router.push('/company-dashboard/job-seekers')} className='custom-btn'>All job seekers</button>
  //     </div>
  //   );
  // }

  const [contactDetails, setContactDetails] = useState([])
  const [openDiv, setOpenDiv] = useState(false)

  // getContactDetails


  const getContactDetails = async (company_id) => {
    if (!user_id) {
      return window.location.href = 'https://bmebharat.com/login';
    }
    try {

      const res = await apiClient.post("/getContactDetails", {
        command: "getContactDetails",
        user_id: user_id,
        target_user_id: company_id
      });

      if (res.data.status === "success") {
        const contactDetails = res.data.response || [];
        setContactDetails(contactDetails)
        setOpenDiv(true)
      } else {
        setContactDetails([])
        setOpenDiv(false)
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  }

  const handleResume = async (ResumeKey) => {
    try {
      const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
        key: ResumeKey,
      });
      if (response.data) {
        window.open(response.data, '_blank', 'noopener,noreferrer');
      } else {
        console.error("Invalid response data:", response.data);
      }
    } catch (error) {
      console.error("Error fetching Resume URL:", error);
    }
  };

  const navigateToDetails = (candidate) => {
    const user_id = candidate.user_id
    router.push(`/company-dashboard/job-seekers/${user_id} `);
  };

  const navigateToUserDetails = (user) => {
    return null
    const user_id = user.user_id
    const user_type = user.target_user_type
    if (user?.target_user_type) {
      if (user_type === 'users') {
        return router.push(`/company-dashboard/users/${user_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/company/${user_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

const InfoField = ({ label, value, highlight = false }) => (
  <div className="flex flex-col">
    <span className="text-sm text-gray-500 dark:text-gray-400 mb-1">{label}</span>
    <span className={`font-medium ${highlight ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'}`}>
      {value || 'Not specified'}
    </span>
  </div>
);
const extractSalaryRange = (salaryText) => {
  // Extract numbers from text like "3 to 6 LPA", "3-6 LPA", "3-6", etc.
  const numbers = salaryText.match(/\d+/g);
  if (numbers && numbers.length >= 2) {
    return `${numbers[0]}-${numbers[1]}`;
  } else if (numbers && numbers.length === 1) {
    return numbers[0];
  }
  return 'NA';
};
const [showImageModal, setShowImageModal] = useState(false);
  return (
<div className="min-h-screen bg-bme-gray-50 dark:bg-gray-900 py-8 transition-colors duration-300">
  <div className="container mx-auto px-4 max-w-6xl">
    
    {/* Header Card */}
<div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-6 transition-colors duration-300">
  <div className="flex items-center justify-between">
    {/* Left side - Back button */}
    <button 
      className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
      onClick={() => router.back()}
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Back
    </button>

    {/* Center - Title and subtitle */}
    <div className="text-center flex-1">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Candidate Profile</h1>
      <p className="text-gray-600 dark:text-gray-400">Complete details of the job seeker</p>
    </div>

    {/* Right side - Empty div for balance */}
    <div className="w-20"></div>
  </div>
</div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left Column - Profile Card */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Profile Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <div className="text-center">
            {/* Clickable Profile Image */}
            <div 
              className="cursor-pointer mx-auto w-fit"
              onClick={() => setShowImageModal(true)}
            >
              <UserProfileImage
                name={posts.first_name}
                imageUrl={imageUrl}
                fileKey={posts?.fileKey}
                size={120}
                fontSize={45}
                className="border-4 border-white dark:border-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-200"
              />
            </div>
            
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-4">
              {posts.first_name} {posts.last_name}
            </h2>
            <p className="text-blue-600 dark:text-blue-400 font-medium mb-4">{posts?.user_category}</p>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg transition-colors duration-300">
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{posts.work_experience?.split(' ')[0] || '0'}</p>
                <p className="text-xs text-blue-600 dark:text-blue-300">Years Exp</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg transition-colors duration-300">
                <p className="text-2xl font-bold text-gray-700 dark:text-gray-300">
                  {posts.expected_salary ? extractSalaryRange(posts.expected_salary) : 'NA'}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">LPA Expected</p>
              </div>
            </div>

            <button 
              className="w-full bg-white dark:bg-gray-800 border border-blue-500/50 dark:border-blue-400/50 text-[#075cab] dark:text-blue-400 hover:bg-[#075cab] dark:hover:bg-blue-600 hover:text-white dark:hover:text-white py-2 rounded-lg font-medium transition-colors duration-200 mb-3"
              onClick={() => getContactDetails(posts.user_id)}
            >
              View Resume & Contact
            </button>
          
          </div>
        </div>

        {/* Skills Card */}
        {posts.expert_in && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-lg">Expertise & Skills</h3>
            <div className="flex flex-wrap gap-2">
              {posts.expert_in.split(',').map((skill, index) => (
                <span key={index} className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-3 py-1 rounded-full text-sm transition-colors duration-300">
                  {skill.trim()}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Languages Card */}
        {posts.languages && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-lg">Languages Known</h3>
            <div className="flex flex-wrap gap-2">
              {posts.languages.split(',').map((lang, index) => (
                <span key={index} className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 px-3 py-1 rounded-full text-sm transition-colors duration-300">
                  {lang.trim()}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Column - Details Cards */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Personal Information Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-lg flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Personal Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoField label="Gender" value={posts.gender} />
            <InfoField label="City" value={posts.city} />
            <InfoField label="State" value={posts.state} />
            <InfoField label="Preferred Cities" value={posts.preferred_cities} />
          </div>
        </div>

        {/* Education Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-lg flex items-center gap-2">
            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
            </svg>
            Education & Qualifications
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoField label="College" value={posts.college} />
            <InfoField label="Qualification" value={posts.education_qualifications} />
          </div>
        </div>

        {/* Career Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-lg flex items-center gap-2">
            <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Career Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoField label="Work Experience" value={posts.work_experience} highlight />
            <InfoField label="Domain Strength" value={posts.domain_strength} />
            <InfoField label="Industry Type" value={posts.industry_type} />
            <InfoField label="Expected Salary" value={posts.expected_salary} highlight />
          </div>
        </div>

        {/* Action Buttons Card */}
  
      </div>
    </div>
  </div>

{/* Image Preview Modal */}
{showImageModal && (
  <div className="fixed inset-0 bg-black bg-opacity-90 flex justify-center items-center p-4 z-50">
    <div className="relative max-w-4xl max-h-full">
      {/* Close Icon - Top Right */}
  <button 
  onClick={() => setShowImageModal(false)}
  className="absolute -top-4 -right-4 text-black dark:text-white hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200 p-3 bg-white dark:bg-gray-800 bg-opacity-100 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 z-10 shadow-lg"
>
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
</button>
      
      {/* Rest of the content remains same */}
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt={`${posts.first_name} ${posts.last_name}`}
          className="max-w-full max-h-[90vh] object-contain rounded-lg"
        />
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 text-center transition-colors duration-300">
          <div className="w-32 h-32 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl font-bold text-gray-500 dark:text-gray-400">
              {posts.first_name?.charAt(0)}{posts.last_name?.charAt(0)}
            </span>
          </div>
          <p className="text-gray-600 dark:text-gray-400">No image available</p>
        </div>
      )}
      
      <div className="text-center mt-4">
        <p className="text-white text-lg font-semibold">
          {posts.first_name} {posts.last_name}
        </p>
        <p className="text-gray-300">{posts?.user_category}</p>
      </div>
    </div>
  </div>
)}

  {/* Contact Modal */}
  {openDiv && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full transition-colors duration-300">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Contact Details</h3>
          <button 
            onClick={() => setOpenDiv(false)}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 transition-colors duration-200 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4 transition-colors duration-300">
            <p className="text-blue-800 dark:text-blue-300 text-sm text-center">
              {contactDetails?.successMessage || 'Network Error'}
            </p>
          </div>

          {contactDetails.target_user_phone_number && (
            <div className="space-y-4">
              <div className="text-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg transition-colors duration-300">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">
                  {contactDetails.target_user_name?.charAt(0) || 'U'}
                </div>
                <h4 className="font-bold text-gray-900 dark:text-white">{contactDetails.target_user_name}</h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{contactDetails?.target_user_category}</p>
              </div>

              <div className="space-y-3">
                <a 
                  href={`tel:${contactDetails?.target_user_phone_number}`}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                >
                  <span className="font-medium text-gray-800 dark:text-gray-300">Call Candidate</span>
                  <span className="text-gray-700 dark:text-gray-300 font-bold">{contactDetails?.target_user_phone_number}</span>
                </a>

                {contactDetails.target_user_resume_key && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleResume(contactDetails?.target_user_resume_key);
                    }}
                    className="w-full flex items-center justify-center gap-2 p-4 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors duration-200"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download Resume
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )}

  <CustomToastContainer />
</div>
  );
};

export default CompanyGetJobseekerDetails;
