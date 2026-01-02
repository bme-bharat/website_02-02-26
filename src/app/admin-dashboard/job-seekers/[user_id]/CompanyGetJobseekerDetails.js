'use client'
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import apiClient from '@/app/utils/apiClient';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

const CompanyGetJobseekerDetails = () => {


  const router = useRouter();
  const [loading, setLoading] = useState(false)
  const [contactDetails, setContactDetails] = useState([])
  const [showImageModal, setShowImageModal] = useState(false);
  const [openDiv, setOpenDiv] = useState(false)
  const [posts, setPosts] = useState(null);
  const [imageUrl, setImageUrl] = useState("");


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

  useEffect(() => {
  const stored = sessionStorage.getItem("selected_job_seeker");
  if (!stored) return;

  const { user_id } = JSON.parse(stored);
  fetchCandidateDetails(user_id);
}, []);

const fetchCandidateDetails = async (user_id) => {
  try {
    const response = await apiClient.post("/getJobProfiles", {
      command: "getJobProfiles",
      user_id,
    });

    const profile = response?.data?.response?.[0];
    if (!profile) return;

    setPosts(profile);

    if (profile.fileKey) {
      const imgRes = await apiClient.post(
        process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
        {
          command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
          key: profile.fileKey,
        }
      );
      setImageUrl(imgRes.data || "");
    }
  } catch (err) {
    console.error("Candidate fetch failed:", err);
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

  if (!posts) {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <p>Loading candidate details...</p>
    </div>
  );
}


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6 transition-colors duration-300">
  <div className="container mx-auto px-4 max-w-7xl">
    
    {/* Single Card Container */}
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 transition-colors duration-300 overflow-hidden">
      <div className='pl-3 pt-3'>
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
      
      <div className="flex flex-col lg:flex-row">
        
        {/* Left Section - 30% (Profile & Personal Info) */}
        <div className="lg:w-[30%] border-r border-gray-200 dark:border-gray-700">
          <div className="p-6">
            {/* Profile Header */}
            <div className="flex flex-col items-center mb-8">
              {/* Profile Image */}
              <div 
                className="cursor-pointer transform hover:scale-105 transition-transform duration-200 mb-4"
                onClick={() => {
                  if (imageUrl && posts?.fileKey) {
                    setShowImageModal(true);
                  }
                }}
              >
                <UserProfileImage
                  name={posts.first_name}
                  imageUrl={imageUrl}
                  fileKey={posts?.fileKey}
                  size={120}
                  fontSize={45}
                  className="border-4 border-white dark:border-gray-800 shadow-lg"
                />
              </div>
              
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                {posts.first_name} {posts.last_name}
              </h2>
              <p className="text-blue-600 dark:text-blue-400 font-medium -mb-2">{posts?.user_category}</p>
            </div>
            
            {/* Divider */}
            <div className="border-t border-gray-200 dark:border-gray-700 my-6"></div>
            
            {/* Personal Information */}
            <div className="mb-6">
              <div className="space-y-4">
                {/* Gender - Format: Gender: Male */}
                <div>
                  <div className="flex items-baseline">
                    <span className="font-medium text-gray-900 dark:text-white mr-2">Gender:</span>
                    <span className="text-medium text-gray-700 dark:text-white">
                      {posts.gender || 'Not specified'}
                    </span>
                  </div>
                </div>
                
                {/* Location - Format: Location: City, State */}
                <div>
                  <div className="flex items-baseline">
                    <span className="font-medium text-gray-900 dark:text-white mr-2">Location:</span>
                    <span className="text-medium text-gray-700 dark:text-white">
                      {posts.city && posts.state ? `${posts.city}, ${posts.state}` : 'Not specified'}
                    </span>
                  </div>
                </div>
                
                {/* Contact Status - Format: Contact Status: Available/Hidden */}
                <div>
                  <div className="flex items-baseline">
                    <span className="font-medium text-gray-900 dark:text-white mr-2">Contact Status:</span>
                    <span className={`text-medium ${contactDetails.length > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-700 dark:text-white'}`}>
                      {contactDetails.length > 0 ? 'Contact details available' : 'Contact details hidden'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="space-y-3">
              <button 
                className="w-full bg-white dark:bg-gray-700 border border-blue-600 dark:border-blue-500 text-black hover:bg-blue-50 dark:hover:bg-blue-900/20 py-3 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                onClick={() => getContactDetails(posts.user_id)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                View Contact Details
              </button>
              
              <button 
                className="w-full bg-white dark:bg-gray-700 border border-blue-600 dark:border-blue-500 text-black hover:bg-blue-50 dark:hover:bg-blue-900/20 py-3 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                onClick={() => {
                  if (posts.resume_key) {
                    handleResume(posts.resume_key);
                  } else if (contactDetails.target_user_resume_key) {
                    handleResume(contactDetails.target_user_resume_key);
                  }
                }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                View Resume
              </button>
            </div>
          </div>
        </div>
        
        {/* Right Section - 70% (Details) */}
        <div className="lg:w-[70%]">
  <div className="p-6">
    {/* Preferred Cities */}
    <div className="mb-4">
      <div className="bg-gray-50 p-2 rounded-lg">
        <div className="grid grid-cols-12 gap-2 items-baseline">
          <div className="col-span-3 flex justify-between items-baseline">
            <span className="font-medium text-gray-900 dark:text-white">Preferred Cities</span>
            <span className="font-medium text-gray-900 dark:text-white">:</span>
          </div>
          <span className="text-medium text-gray-500 dark:text-white col-span-8">
            {posts.preferred_cities || 'Not specified'}
          </span>
        </div>
      </div>
    </div>
    
    {/* College/University */}
    <div className="mb-4">
  <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg">
    {/* Mobile: Stack vertically, Desktop: Grid layout */}
    <div className="flex flex-col sm:grid sm:grid-cols-12 sm:gap-2 sm:items-baseline">
      {/* Label Section */}
      <div className="sm:col-span-3 flex justify-between items-baseline mb-1 sm:mb-0">
        <span className="font-medium text-gray-900 dark:text-white">College/University</span>
        <span className="font-medium text-gray-900 dark:text-white">:</span>
      </div>
      
      {/* Value Section */}
      <div className="sm:col-span-8">
        <span className="text-medium text-gray-500 dark:text-white break-words whitespace-normal">
          {posts.college || 'Not specified'}
        </span>
      </div>
    </div>
  </div>
</div>
    
    {/* Qualification */}
    <div className="mb-4">
      <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg">
        <div className="grid grid-cols-12 gap-2 items-baseline">
          <div className="col-span-3 flex justify-between items-baseline">
            <span className="font-medium text-gray-900 dark:text-white">Qualification</span>
            <span className="font-medium text-gray-900 dark:text-white">:</span>
          </div>
          <span className="text-medium text-gray-500 dark:text-white col-span-8">
            {posts.education_qualifications || 'Not specified'}
          </span>
        </div>
      </div>
    </div>
    
    {/* Work Experience */}
    <div className="mb-4">
      <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg">
        <div className="grid grid-cols-12 gap-2 items-baseline">
          <div className="col-span-3 flex justify-between items-baseline">
            <span className="font-medium text-gray-900 dark:text-white">Work Experience</span>
            <span className="font-medium text-gray-900 dark:text-white">:</span>
          </div>
          <span className="text-medium text-gray-500 dark:text-white col-span-8">
            {posts.work_experience || 'Not specified'}
          </span>
        </div>
      </div>
    </div>
    
    {/* Domain Strength */}
    <div className="mb-4">
      <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg">
        <div className="grid grid-cols-12 gap-2 items-baseline">
          <div className="col-span-3 flex justify-between items-baseline">
            <span className="font-medium text-gray-900 dark:text-white">Domain Strength</span>
            <span className="font-medium text-gray-900 dark:text-white">:</span>
          </div>
          <span className="text-medium text-gray-500 dark:text-white col-span-8">
            {posts.domain_strength || 'Not specified'}
          </span>
        </div>
      </div>
    </div>
    
    {/* Industry Type */}
    <div className="mb-4">
      <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg">
        <div className="grid grid-cols-12 gap-2 items-baseline">
          <div className="col-span-3 flex justify-between items-baseline">
            <span className="font-medium text-gray-900 dark:text-white">Industry Type</span>
            <span className="font-medium text-gray-900 dark:text-white">:</span>
          </div>
          <span className="text-medium text-gray-500 dark:text-white col-span-8">
            {posts.industry_type || 'Not specified'}
          </span>
        </div>
      </div>
    </div>
    
    {/* Expected Salary */}
    <div className="mb-4">
      <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg">
        <div className="grid grid-cols-12 gap-2 items-baseline">
          <div className="col-span-3 flex justify-between items-baseline">
            <span className="font-medium text-gray-900 dark:text-white">Expected Salary</span>
            <span className="font-medium text-gray-900 dark:text-white">:</span>
          </div>
          <span className="text-medium text-gray-500 dark:text-white col-span-8">
            {posts.expected_salary || 'Not specified'}
          </span>
        </div>
      </div>
    </div>
    
    {/* Skills Section */}
    {posts.expert_in && (
      <div className="mb-4">
        <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg">
          <div className="grid grid-cols-12 gap-2 items-baseline">
            <div className="col-span-3 flex justify-between items-baseline">
              <span className="font-medium text-gray-900 dark:text-white">Expertise & Skills</span>
              <span className="font-medium text-gray-900 dark:text-white">:</span>
            </div>
            <span className="text-medium text-gray-500 dark:text-white col-span-8">
              {posts.expert_in || 'Not specified'}
            </span>
          </div>
        </div>
      </div>
    )}
    
    {/* Languages Section */}
    {posts.languages && (
      <div className="mb-4">
        <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg">
          <div className="grid grid-cols-12 gap-2 items-baseline">
            <div className="col-span-3 flex justify-between items-baseline">
              <span className="font-medium text-gray-900 dark:text-white">Languages Known</span>
              <span className="font-medium text-gray-900 dark:text-white">:</span>
            </div>
            <span className="text-medium text-gray-500 dark:text-white col-span-8">
              {posts.languages || 'Not specified'}
            </span>
          </div>
        </div>
      </div>
    )}
  </div>
</div>
      </div>
    </div>
  </div>

  {/* Image Preview Modal */}
  {showImageModal && (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex justify-center items-center p-4 z-50">
      <div className="relative max-w-4xl max-h-full">
        <button 
          onClick={() => setShowImageModal(false)}
          className="absolute -top-4 -right-4 text-black dark:text-white hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200 p-3 bg-white dark:bg-gray-800 bg-opacity-100 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 z-10 shadow-lg"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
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
