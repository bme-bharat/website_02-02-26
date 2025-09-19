'use client'
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import apiClient from '@/app/utils/apiClient';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

const CompanyGetJobseekerDetails = ({ imageUrl, posts }) => {


  const router = useRouter();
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


  // if (!posts) {
  //   return (
  //     <div className="flex flex-col items-center justify-center mt-10 gap-2">
  //       <p className='m-0 text-[16px]'>Job seeker details not available.</p>
  //       <button onClick={() => router.push('/company-dashboard/job-seekers')} className='custom-btn'>All job seekers</button>
  //     </div>
  //   );
  // }

  return (
    <div className=" px-4 py-10 bg-bme_grey max-w-bme mx-auto">

      <h1 className="custom-h1  text-center mb-8 mt-5 ">Job Seeker Details</h1>

      {/* Container for all details */}
      <div className="bg-bme_white border max-w-5xl w-full mx-auto border-gray-200 rounded-lg shadow-lg p-6">
        <div className="flex flex-col items-center mb-6">
                  <UserProfileImage
                    name={posts.first_name}
                    imageUrl={imageUrl}
                    fileKey={posts?.fileKey}
                    size={128}
                    fontSize={50}
                    className='my-2'
                  />
          <div className="flex flex-col justify-start mb-2">
            <span className="font-bold text-lg text-center text-[18px]">{posts.first_name}{" "}{posts.last_name}</span>
            <span className="text-sm text-text_grey -mt-1">{posts?.user_category}</span>
          </div>
          <button className="custom-btn mt-2" onClick={() => {
            handleResume(posts.resume_key)
            // window.open(
            //   "https://wa.me/+918310491223",
            //   "_blank",
            //   "noopener noreferrer"
            // )
          }}>
            View resume
          </button>
        </div>

        {/* Centered grid of details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ">


          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">Gender</span>
            <span className="mr-1">:</span>
            <span> {posts.gender || 'N/A'}</span>
          </div>
          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">Work experience</span>
            <span className="mr-1">:</span>
            <span> {posts.work_experience || 'N/A'}</span>
          </div>
          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">College</span>
            <span className="mr-1">:</span>
            <span> {posts.college || 'N/A'}</span>
          </div>
          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">Educational qualification</span>
            <span className="mr-1">:</span>
            <span> {posts.education_qualifications || 'N/A'}</span>
          </div>
          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">Expert in</span>
            <span className="mr-1">:</span>
            <span> {posts.expert_in || 'N/A'}</span>
          </div>


          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">City</span>
            <span className="mr-1">:</span>
            <span> {posts.city || 'N/A'}</span>
          </div>
          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">State</span>
            <span className="mr-1">:</span>
            <span> {posts.state || 'N/A'}</span>
          </div>


          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">Domain strength</span>
            <span className="mr-1">:</span>
            <span> {posts.domain_strength || 'N/A'}</span>
          </div>

          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">Industry type</span>
            <span className="mr-1">:</span>
            <span> {posts.industry_type || 'N/A'}</span>
          </div>


          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">Languages known</span>
            <span className="mr-1">:</span>
            <span> {posts.languages || 'N/A'}</span>
          </div>


          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">Preferred cities</span>
            <span className="mr-1">:</span>
            <span> {posts.preferred_cities || 'N/A'}</span>
          </div>
          <div className="flex justify-start ">
            <span className="font-bold w-36 shrink-0">Expected salary</span>
            <span className="mr-1">:</span>
            <span> {posts.expected_salary || 'N/A'}</span>
          </div>
        </div>

        <div className="w-full flex items-center justify-center mx-auto mt-3 space-x-4">

          <button className="custom-btn" onClick={() => {
            router.back()
          }}>
            Back
          </button>

        </div>
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default CompanyGetJobseekerDetails;
