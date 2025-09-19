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

  return (
    <div className='bg-bme_grey py-5'>


      <div className="max-w-6xl py-10 min-h-[90vh] mx-2 sm:mx-10 md:mx-auto bg-bme_white shadow-md rounded-lg">
        <div className="flex items-center mx-auto justify-center space-x-4">
          {/* Profile Image */}
          {/* <img
            src={imgurl || '/assets/images/male-defaultImage.jpg'}
            onContextMenu={(e) => e.preventDefault()}
            alt="Profile"
            className="w-32 h-32 object-contain rounded-full"
          /> */}
          <div className="flex justify-center items-center pt-2">
            <UserProfileImage
              fileKey={profile.fileKey}
              imageUrl={imgurl}
              name={profile.first_name}
              size={100}
              fontSize={40}
            />
          </div>
          <div>
            {/* Name and Personal Info */}
            <div className="flex flex-col justify-start m-1 mb-2">
              <span className="font-bold text-h1 text-[18px]">
                {profile.first_name} {profile.last_name}
              </span>
              <span className="text-sm text-text_grey -mt-1">{profile?.user_category}</span>
            </div>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Gender</span>
              <span className="mr-1">:</span>
              <span> {profile.gender || 'Not specified'}</span>
            </div>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Work Experience</span>
              <span className="mr-1">:</span>
              <span> {profile.work_experience || 'Not specified'}</span>
            </div>
          </div>
        </div>

        {/* More Details */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 justify-center items-center gap-6 w-[90%] sm:w-[70%] mx-auto">
          <div>
            <h3 className="text-h1 font-bold">Contact details</h3>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Phone</span>
              <span className="mr-1">:</span>
              <span> {profile.user_phone_number || 'Not specified'}</span>
            </div>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Email</span>
              <span className="mr-1">:</span>
              <span> {profile.user_email_id || 'Not specified'}</span>
            </div>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Location</span>
              <span className="mr-1">:</span>
              <span> {profile.city || 'Not specified'}, {profile.state || 'Not specified'}</span>
            </div>
          </div>

          <div>
            <h3 className="text-h1 font-bold">Job preferences</h3>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Preferred cities</span>
              <span className="mr-1">:</span>
              <span> {profile.preferred_cities || 'Not specified'}</span>
            </div>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Expected salary</span>
              <span className="mr-1">:</span>
              <span> {profile.expected_salary || 'Not specified'}</span>
            </div>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Domain strength</span>
              <span className="mr-1">:</span>
              <span> {profile.domain_strength || 'Not specified'}</span>
            </div>
          </div>

          <div>
            <h3 className="text-h1 font-bold">Industry type</h3>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Type</span>
              <span className="mr-1">:</span>
              <span> {profile.industry_type || 'Not specified'}</span>
            </div>
          </div>

          <div>
            <h3 className="text-h1 font-bold">Expert in</h3>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Skills</span>
              <span className="mr-1">:</span>
              <span> {profile.expert_in || 'Not specified'}</span>
            </div>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Education </span>
              <span className="mr-1">:</span>
              <span> {profile.education_qualifications || 'Not specified'}</span>
            </div>
          </div>

          <div>
            <h3 className="text-h1 font-bold">Languages known</h3>
            <div className="flex justify-start">
              <span className=" w-36 shrink-0">Languages</span>
              <span className="mr-1">:</span>
              <span> {profile.languages || 'Not specified'}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-center mx-auto no-underline gap-2">
          {profile && profile.resume_key && (
            <button
              onClick={() => handleResume(profile.resume_key)}
              className="custom-btn no-underline"
            >
              Resume
            </button>
          )}
          <button
            className="custom-btn"
            onClick={() => handleEditJObProfile(profile)}
          >
            Edit job profile
          </button>
          <button
            type="button"
            className="custom-btn bg-red-500 text-white w-fit px-3 hover:bg-red-600 hover:text-white dark:text-white dark:border-none"
            onClick={() => handleDelete()}
          >
            Delete
          </button>
        </div>

        <CustomToastContainer />
      </div>
    </div>

  );
};

export default JobProfile;
