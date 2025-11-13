'use client'

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const JobProfile = () => {
  const [profile, setProfile] = useState(null);
  const { user } = useContext(AuthContext)
  const router = useRouter()
  const user_type = user?.user_type
  const gender = user?.gender

  const [imgurl, setImgUrl] = useState()
  const [fileKey, setfileKey] = useState()
  const [loading, setLoading] = useState(true);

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
  <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-8 px-4">
  <div className="max-w-6xl mx-auto">
    {/* Main Profile Card */}
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-100 to-blue-60 px-6 py-8 text-white">
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Profile Image */}
          <div className="relative group">
            <div className="relative cursor-pointer transform transition-transform duration-300 group-hover:scale-105">
              <UserProfileImage
                fileKey={profile.fileKey}
                imageUrl={imgurl}
                name={profile.first_name}
                size={120}
                fontSize={36}
                className="border-4 border-white/80 shadow-2xl"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-full transition-colors duration-300" />
            </div>
          </div>
          
          {/* Basic Info */}
          <div className="text-center md:text-left flex-1">
            <h1 className="text-3xl font-bold mb-2">
              {profile.first_name} {profile.last_name}
            </h1>
            <p className="text-black-100 text-lg mb-4">{profile?.user_category}</p>
            
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                <span className="font-medium">Gender:</span> {profile.gender || 'Not specified'}
              </div>
              <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                <span className="font-medium">Experience:</span> {profile.work_experience || 'Not specified'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Details Grid */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
          
          {/* Contact Details Card */}
          <div className="bg-gradient-to-br from-blue-30 to-cyan-20 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-6 border border-blue-100 dark:border-blue-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Contact Details</h3>
            </div>
            <div className="space-y-3">
              <InfoCardRow label="Phone" value={profile.user_phone_number} />
              <InfoCardRow label="Email" value={profile.user_email_id} />
              <InfoCardRow label="Location" value={`${profile.city || 'Not specified'}, ${profile.state || 'Not specified'}`} />
            </div>
          </div>

          {/* Job Preferences Card */}
          <div className="bg-gradient-to-br from-green-30 to-emerald-20 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border border-green-100 dark:border-green-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Job Preferences</h3>
            </div>
            <div className="space-y-3">
              <InfoCardRow label="Preferred Cities" value={profile.preferred_cities} />
              <InfoCardRow label="Expected Salary" value={profile.expected_salary} />
              <InfoCardRow label="Domain Strength" value={profile.domain_strength} />
            </div>
          </div>

          {/* Industry & Expertise Card */}
          <div className="bg-gradient-to-br from-purple-30 to-violet-20 dark:from-purple-900/20 dark:to-violet-900/20 rounded-xl p-6 border border-purple-100 dark:border-purple-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-800 rounded-lg">
                <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Industry & Expertise</h3>
            </div>
            <div className="space-y-3">
              <InfoCardRow label="Industry Type" value={profile.industry_type} />
              <InfoCardRow label="Skills" value={profile.expert_in} />
              <InfoCardRow label="Education" value={profile.education_qualifications} />
            </div>
          </div>

          {/* Languages Card */}
          <div className="bg-gradient-to-br from-orange-30 to-amber-20 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl p-6 border border-orange-100 dark:border-orange-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-100 dark:bg-orange-800 rounded-lg">
                <svg className="w-5 h-5 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Languages Known</h3>
            </div>
            <div className="space-y-3">
              <InfoCardRow label="Languages" value={profile.languages} />
            </div>
          </div>

        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          {profile && profile.resume_key && (
            <button
              onClick={() => handleResume(profile.resume_key)}
              className="flex items-center gap-2 bg-white hover:bg-green-400 text-black font-semibold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              View Resume
            </button>
          )}
          
          <button
            onClick={() => handleEditJObProfile(profile)}
            className="flex items-center gap-2 bg-white hover:bg-[#064a8f] text-black hover:text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Job Profile
          </button>
          
          <button
            onClick={() => handleDelete()}
            className="flex items-center gap-2 bg-white hover:bg-red-400 text-black font-semibold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete Profile
          </button>
        </div>
      </div>
    </div>
  </div>

  <CustomToastContainer />
</div>

  );
};

export default JobProfile;
