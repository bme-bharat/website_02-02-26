'use client'

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import ImageZoomModal from '@/app/utils/ImageZoomModal'; // Import the modal component

const JobProfile = () => {
  const [profile, setProfile] = useState(null);
  const { user } = useContext(AuthContext)
  const router = useRouter()
  const user_type = user?.user_type
  const gender = user?.gender

  const [imgurl, setImgUrl] = useState()
  const [fileKey, setfileKey] = useState()
  const [loading, setLoading] = useState(true);

  // Modal state
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');

  useEffect(() => {
    if (typeof imgurl == "string") {
      setImgUrl(imgurl)
    } else {
      setImgUrl('')
    }
  }, [imgurl])

  useEffect(() => {

    const fetchJobProfile = async () => {
      try {
        const response = await apiClient.post(
          '/getJobProfiles',
          { command: 'getJobProfiles', user_id: user.user_id }
        );

        setProfile(response.data.response[0]);
        setfileKey(response.data.response[0].fileKey)

      } catch (error) {
        console.error('Error fetching the job profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobProfile();
  }, []);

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


  useEffect(() => {
    const handleprofile = async (profileKey) => {
      try {
        if (profileKey) {
          const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: profileKey,
          });
          if (response.status == 200) {
            setImgUrl(response.data)

          } else {
            console.error("Invalid response data:", response.data);
          }
        }
        const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
          command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
          key: profileKey,
        });
        if (response.status == 200) {
          setImgUrl(response.data)

        } else {
          console.error("Invalid response data:", response.data);
        }
      } catch (error) {
        console.error("Error fetching profile URL:", error);
      }
    };
    handleprofile(fileKey);

  }, [fileKey]);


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

  const handleEditJObProfile = () => {
    router.push(`/user-dashboard/profile/job-profile/edit`)
  }

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this job profile? Deleting it will remove all job applications, this action cannot be undone")) {
      try {
        const response = await apiClient.post(
          "/deleteJobProfile",
          {
            command: "deleteJobProfile",
            user_id: user.user_id,
          }
        );

        if (response.data.status === "success") {
          toast.success("Your job profile has been successfully deleted!");

          setProfile(null)
        } else {
          toast.error("Job profile not exists");
        }
      } catch (error) {
        toast.error("You don't have an internet connection");
      }
    }
  };

  // Open modal function
  const openModal = (imageUrl, fileKey) => {
    if (!imageUrl && !fileKey) {
      // If no imageUrl or fileKey, use default image
      const defaultImage = setDefaultImage(user_type, gender, fileKey);
      setModalImage(defaultImage);
      setModalOpen(true);
      return;
    }

    // Use provided imageUrl or fallback to default
    setModalImage(imageUrl || setDefaultImage(user_type, gender, fileKey));
    setModalOpen(true);
  };

  // Close modal function
  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
  };

  if (loading) {
    return <Loader />
  }

  if (!profile) {
    return (
      <div className="flex min-h-[85vh] flex-col items-center justify-center">

        <CustomToastContainer />
        <p className='m-0'>You do not have a job profile.</p>
        <button
          className="mt-2 custom-btn"
          onClick={() => router.push(`/user-dashboard/profile/job-profile/create`)} // Adjust the route to your create job profile path
        >
          Create job profile
        </button>
      </div>
    );
  }
  const InfoCardRow = ({ label, value }) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</span>
      <span className="text-sm font-semibold text-gray-800 dark:text-white text-right max-w-[60%]">
        {value || "Not specified"}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6 transition-colors duration-300">
      <div className="container mx-auto px-4 max-w-7xl">

        {/* Single Card Container */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 transition-colors duration-300 overflow-hidden">

          <div className="flex flex-col lg:flex-row">

            {/* Left Section - 30% (Profile & Personal Info) */}
            <div className="lg:w-[30%] border-r border-gray-200 dark:border-gray-700">
              <div className="p-6">
                {/* Profile Header */}
                <div className="relative">
                  {/* Edit Button - Top-right of the entire profile section */}
                  <div className="absolute top-0 right-0">
                    <button
                      onClick={() => handleEditJObProfile(profile)}
                      className="flex items-center gap-2 bg-white dark:bg-gray-700 hover:bg-blue-200 border border-blue-600 dark:border-blue-500 text-black font-medium p-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md"
                      title="Edit Job Profile"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </button>
                  </div>

                  {/* Profile Content */}
                  <div className="flex flex-col items-center mb-8 pt-10"> {/* Added pt-10 to account for button height */}
                    {/* Profile Image */}
                    <div className="mb-4">
                      <div
                        className="cursor-pointer transform hover:scale-105 transition-transform duration-200"
                        onClick={() => openModal(imgurl, profile.fileKey)}
                      >
                        <UserProfileImage
                          fileKey={profile.fileKey}
                          imageUrl={imgurl}
                          name={profile.first_name}
                          size={120}
                          fontSize={36}
                          className="border-4 border-white dark:border-gray-800 shadow-lg"
                        />
                      </div>
                    </div>

                    {/* Name and Category */}
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                      {profile.first_name} {profile.last_name}
                    </h2>
                    <p className="text-blue-600 dark:text-blue-400 font-medium">{profile?.user_category}</p>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-200 dark:border-gray-700 my-6"></div>

                {/* Personal Information */}
                <div className="mb-4">
                  <div className="space-y-4">
                    {/* Gender */}
                    <div>
                      <div className="flex items-baseline">
                        <span className="font-medium text-gray-900 dark:text-white mr-2">Gender:</span>
                        <span className="text-medium text-gray-700 dark:text-white">
                          {profile.gender || 'Not specified'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>


                {/* Contact Details */}
                <div className="mb-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-baseline">
                        <span className="font-medium text-gray-900 dark:text-white mr-2">Phone:</span>
                        <span className="text-medium text-gray-700 dark:text-white">
                          {profile.user_phone_number || 'Not specified'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-baseline">
                        <span className="font-medium text-gray-900 dark:text-white mr-2">Email:</span>
                        <span className="text-medium text-gray-700 dark:text-white">
                          {profile.user_email_id || 'Not specified'}
                        </span>
                      </div>
                    </div>

                    {profile.languages && (
                      <div>
                        <div className="flex items-baseline">
                          <span className="font-medium text-gray-900 dark:text-white mr-2">Languages:</span>
                          <span className="text-medium text-gray-700 dark:text-white">
                            {profile.languages || 'Not specified'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  {/* View Resume Button */}
                  {profile && profile.resume_key && (
                    <button
                      className="w-full bg-white dark:bg-gray-700 border border-blue-600 dark:border-blue-500 text-black hover:bg-blue-50 dark:hover:bg-blue-900/20 py-3 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                      onClick={() => handleResume(profile.resume_key)}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      View Resume
                    </button>
                  )}

                  {/* Delete Profile Button */}
                  <button
                    className="w-full bg-white dark:bg-gray-700 border border-red-600 dark:border-red-500 text-black hover:bg-red-50 dark:hover:bg-red-900/20 py-3 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                    onClick={() => handleDelete()}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete Profile
                  </button>
                </div>
              </div>
            </div>

            {/* Right Section - 70% (Details) */}
            <div className="
              lg:w-[70%]
              h-auto
              md:h-[70vh]
              lg:h-[75vh]
              xl:h-[80vh]
              2xl:h-[85vh]
              flex flex-col
            ">

              <div className="
  overflow-y-auto
  p-3 sm:p-4 md:p-5 lg:p-6
  text-sm sm:text-sm md:text-base lg:text-[15px] xl:text-base
">


                {/* Education Qualification */}
                <div className="mb-4">
                  <div className="
  bg-gray-50 dark:bg-gray-700/50
  p-2 sm:p-2 lg:p-2 2xl:p-4
  rounded-md lg:rounded-lg
">

                    <div className="grid grid-cols-12 gap-2 items-baseline">
                      <div className="col-span-3 flex justify-between items-baseline">
                        <span className="font-medium text-gray-900 dark:text-white">Education</span>
                        <span className="font-medium text-gray-900 dark:text-white">:</span>
                      </div>
                      <span className="text-medium text-gray-500 dark:text-white col-span-8">
                        {profile.education_qualifications || 'Not specified'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Experience */}
                <div className="mb-4">
                  <div className="
  bg-gray-50 dark:bg-gray-700/50
  p-2 sm:p-2 lg:p-2 2xl:p-4
  rounded-md lg:rounded-lg
">
                    <div className="grid grid-cols-12 gap-2 items-baseline">
                      <div className="col-span-3 flex justify-between items-baseline">
                        <span className="font-medium text-gray-900 dark:text-white">Experience</span>
                        <span className="font-medium text-gray-900 dark:text-white">:</span>
                      </div>
                      <span className="text-medium text-gray-500 dark:text-white">
                        {profile.work_experience || 'Not specified'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Domain Strength */}
                <div className="mb-4">
                  <div className="
  bg-gray-50 dark:bg-gray-700/50
  p-2 sm:p-2 lg:p-2 2xl:p-4
  rounded-md lg:rounded-lg
">
                    <div className="grid grid-cols-12 gap-2 items-baseline">
                      <div className="col-span-3 flex justify-between items-baseline">
                        <span className="font-medium text-gray-900 dark:text-white">Domain Strength</span>
                        <span className="font-medium text-gray-900 dark:text-white">:</span>
                      </div>
                      <span className="text-medium text-gray-500 dark:text-white col-span-8">
                        {profile.domain_strength || 'Not specified'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div className="mb-4">
                  <div className="
  bg-gray-50 dark:bg-gray-700/50
  p-2 sm:p-2 lg:p-2 2xl:p-4
  rounded-md lg:rounded-lg
">
                    <div className="grid grid-cols-12 gap-2">
                      {/* Label Section - Fixed width */}
                      <div className="col-span-3 flex items-start">
                        <div className="flex justify-between w-full">
                          <span className="font-medium text-gray-900 dark:text-white">Location</span>
                          <span className="font-medium text-gray-900 dark:text-white">:</span>
                        </div>
                      </div>

                      {/* Value Section - Takes remaining space, allows wrapping */}
                      <div className="col-span-9">
                        <span className="text-medium text-gray-500 dark:text-white break-words whitespace-normal">
                          {profile.city && profile.state ? `${profile.city}, ${profile.state}` : 'Not specified'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preferred Cities */}
                <div className="mb-4">
                  <div className="
  bg-gray-50 dark:bg-gray-700/50
  p-2 sm:p-2 lg:p-2 2xl:p-4
  rounded-md lg:rounded-lg
">
                    <div className="grid grid-cols-12 gap-2 items-baseline">
                      <div className="col-span-3 flex justify-between items-baseline">
                        <span className="font-medium text-gray-900 dark:text-white">Preferred Cities</span>
                        <span className="font-medium text-gray-900 dark:text-white">:</span>
                      </div>
                      <span className="text-medium text-gray-500 dark:text-white col-span-8">
                        {profile.preferred_cities || 'Not specified'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expected Salary */}
                <div className="mb-4">
                  <div className="
  bg-gray-50 dark:bg-gray-700/50
  p-2 sm:p-2 lg:p-2 2xl:p-4
  rounded-md lg:rounded-lg
">
                    <div className="grid grid-cols-12 gap-2 items-baseline">
                      <div className="col-span-3 flex justify-between items-baseline">
                        <span className="font-medium text-gray-900 dark:text-white">Expected Salary</span>
                        <span className="font-medium text-gray-900 dark:text-white">:</span>
                      </div>
                      <span className="text-medium text-gray-500 dark:text-white col-span-8">
                        {profile.expected_salary || 'Not specified'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Industry Type */}
                <div className="mb-4">
                  <div className="
  bg-gray-50 dark:bg-gray-700/50
  p-2 sm:p-2 lg:p-2 2xl:p-4
  rounded-md lg:rounded-lg
">
                    <div className="grid grid-cols-12 gap-2 items-baseline">
                      <div className="col-span-3 flex justify-between items-baseline">
                        <span className="font-medium text-gray-900 dark:text-white">Industry Type</span>
                        <span className="font-medium text-gray-900 dark:text-white">:</span>
                      </div>
                      <span className="text-medium text-gray-500 dark:text-white col-span-8">
                        {profile.industry_type || 'Not specified'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Skills Section */}
                {profile.expert_in && (
                  <div className="mb-4">
                    <div className="
  bg-gray-50 dark:bg-gray-700/50
  p-2 sm:p-2 lg:p-2 2xl:p-4
  rounded-md lg:rounded-lg
">
                      <div className="grid grid-cols-12 gap-2 items-baseline">
                        <div className="col-span-3 flex justify-between items-baseline">
                          <span className="font-medium text-gray-900 dark:text-white">Skills</span>
                          <span className="font-medium text-gray-900 dark:text-white">:</span>
                        </div>
                        <span className="text-medium text-gray-500 dark:text-white col-span-8">
                          {profile.expert_in || 'Not specified'}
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

      {/* Image Zoom Modal */}
      <ImageZoomModal
        imageUrl={modalImage}
        isOpen={isModalOpen}
        onClose={closeModal}
        defaultImage={setDefaultImage(user_type, gender, profile?.fileKey)}
      />

      <CustomToastContainer />
    </div>

  );
};

export default JobProfile;