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

  return (
    <div className="px-4 py-0 bg-bme_grey max-w-bme mx-auto">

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
            <span className="font-bold text-lg text-center text-[18px]">{posts.first_name} {posts.last_name}</span>
            <span className="text-sm text-text_grey -mt-1">{posts?.user_category}</span>
          </div>
          <button className="custom-btn mt-2"
            onClick={() =>
              getContactDetails(posts.user_id)
            }
          >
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
          <button
            className=" custom-btn "
            onClick={() =>
              getContactDetails(posts.user_id)
            }
          >
            Contact
          </button>
          <button className="custom-btn" onClick={() => {
            router.back()
          }}>
            Back
          </button>

        </div>
      </div>

      {openDiv && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">

            <div className="absolute top-0 right-4 p-4 " onClick={() => {
              setOpenDiv(false)
            }}>
              <ImCross />
            </div>
            <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center"><TiInfo className="w-10 h-5 hidden md:flex" />{contactDetails?.successMessage || 'Network Error'}</p>
            {contactDetails.target_user_phone_number && (

              <div className="p-3  border rounded-lg mt-3 ">
                <div className="">
                  <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => {
                    navigateToUserDetails(contactDetails)
                  }}>
                    <span className="font-bold text-lg">{contactDetails.target_user_name?.slice(0, 25) || "N/A"} {contactDetails.target_user_name?.length > 25 && ".."}</span>
                    <span className="text-sm text-text_grey -mt-1">{contactDetails?.target_user_category}</span>
                  </div>
                </div>
                {contactDetails.target_user_phone_number && (
                  <div className="flex justify-start items-center py-1">
                    <p className="w-48">User contact number</p>

                    <a href={`tel:${contactDetails?.target_user_phone_number}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
                      : {contactDetails?.target_user_phone_number}
                    </a>

                  </div>
                )}

                {contactDetails.target_user_resume_key && (

                  <button className="text-blue-600 hover:underline text-sm flex mt-1" onClick={(e) => {
                    e.stopPropagation()
                    handleResume(contactDetails?.target_user_resume_key)

                  }}>
                    <IoAttachSharp className="w-5 h-5 " /> Candidate resume
                  </button>
                )}

                {/* {contactDetails.company_email_id && (
                            <div className="flex justify-start items-center pt-1">
                              <p className="w-48">company email id</p>
          
          
                              <a href={`mailto:${contactDetails?.company_email_id}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
                                : {" "} {contactDetails?.company_email_id || "Not specified"}
                              </a>
          
                            </div>
                          )} */}
              </div>
            )}
          </div>
        </div>
      )}

      <CustomToastContainer />
    </div>
  );
};

export default CompanyGetJobseekerDetails;
