'use client'

import React, { useContext, useEffect, useRef, useState } from "react";
import { FaArrowCircleRight } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import UserProfileImage from "../UI/UserProfileImage";

function Client_UserHomeJobSection() {
  const router = useRouter();
  const [usertype, setUserType] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const [jobs, setJobs] = useState([]);
  const [jobImageUrls, setJobImageUrls] = useState({});

  useEffect(() => {
    if (user) {
      setUserType(user.user_type);
      fetchJobs();
    }
  }, [user]);

  const videoRef = useRef(null);

  const navigateToJobDetails = (post_id) => {

    const dashboardPath =
      usertype === "users" ? "/user-dashboard" :
        usertype === "company" ? "/company-dashboard" :
          "/admin-dashboard";

    router.push(`${dashboardPath}/jobs/${post_id}`);
  };

  const handlejobsClick = () => {

    const dashboardPath =
      usertype === "users" ? "/user-dashboard" :
        usertype === "company" ? "/company-dashboard" :
          "/admin-dashboard";

    router.push(`${dashboardPath}/jobs`);
  };

  const fetchJobs = async () => {
    try {
      const res = await apiClient.post("/getAllJobPosts", {
        command: "getAllJobPosts",
        limit: 7
      });

      const jobs = res.data.response || [];
      setJobs(jobs);

      const urlsObject = {};
      await Promise.all(
        jobs.map(async (job) => {
          if (job?.fileKey) {
            const imgRes = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: job?.fileKey,
            });
            const imgUrl = await imgRes.data;
            if (imgUrl) {
              urlsObject[job.post_id] = imgUrl;
            }
          }
        })
      );
      setJobImageUrls(urlsObject);
    } catch (error) {
      console.error("Error fetching Jobs:", error);
    }
  };

  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/company-defaultImage.jpg";
  };

  const renderJobCard = (item, index) => {
    const formattedPostedTime = new Date(
      item.job_post_created_on * 1000
    ).toLocaleDateString("en-GB");

    const imageUrl = jobImageUrls[item.post_id];

    return (
      <div
        className="group relative"
        onClick={() => navigateToJobDetails(item.post_id)}
      >
        {/* Gradient Background */}
        <div
          className="
          absolute inset-0 rounded-3xl
          transition-all duration-500
          group-hover:opacity-90
        "
        ></div>

        {/* Main Card */}
        <div
          className="
          relative
          h-[330px]
          w-full
          rounded-xl
          px-2
          pt-6
          pb-2
          flex
          flex-col
          justify-between
          bg-white/95
          backdrop-blur-sm
          border border-white/50
          shadow-xl
          hover:shadow-2xl
          transition-all duration-300
          cursor-pointer
          group-hover:scale-[1.02]
          overflow-hidden
          mb-2
        "
        >
          {/* TOP: Logo + Job Title */}
          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              <div className="absolute -inset-4 bg-gradient-to-br from-white/50 to-transparent rounded-2xl blur-md"></div>
              <div className="relative w-[100px] h-[80px] flex items-center justify-center">
                <UserProfileImage
                  fileKey={item.fileKey}
                  imageUrl={imageUrl}
                  name={item.company_name}
                  size={100}
                  fontSize={32}
                  list={true}
                  className="rounded-2xl border-4 border-white shadow-lg"
                />
              </div>
            </div>

            {/* Job Title */}
            <h3 className="text-lg font-bold text-gray-900 text-center line-clamp-2 min-h-[48px]">
              {item.job_title?.slice(0, 40) || "N/A"}
              {item.job_title?.length > 40 && ".."}
            </h3>

            {/* Company + Category */}
            <span className="text-sm font-semibold text-gray-700 mt-1 truncate">
              {item.company_name}
            </span>
            <span className="text-xs text-text_grey truncate">
              {item.category}
            </span>
          </div>

          {/* MIDDLE: Job Details */}
          <div className="text-sm text-gray-700 space-y-1 mt-3">
            <div className="flex">
              <span className="w-24 font-medium">Experience</span>
              <span>: {item.experience_required || "N/A"}</span>
            </div>
            <div className="flex">
              <span className="w-24 font-medium">Location</span>
              <span>: {item.working_location || "N/A"}</span>
            </div>
            <div className="flex">
              <span className="w-24 font-medium">Posted On</span>
              <span>: {formattedPostedTime}</span>
            </div>
          </div>

          {/* BOTTOM: View Details */}
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-gray-500 font-medium">
              View details
            </span>

            <div
              className="
              w-12 h-12 rounded-xl flex items-center justify-center
              bg-gray-100
              group-hover:scale-110
              transition-transform duration-300
            "
            >
              <FaArrowCircleRight className="text-xl text-blue-500" />
            </div>
          </div>
        </div>
      </div>
    );
  };


  return (
    <>
      <div className="w-full px-4 bg-bme_grey ">
        <h1 className="text-h1 font-bold text-bme_blue mt-7 mb-2 text-left ml-3">
          Jobs
        </h1>
        <div className="relative">
          <div className="
            grid
            gap-2
            grid-cols-1
            sm:grid-cols-2
            md:grid-cols-3
            lg:grid-cols-4
            xl:grid-cols-5
          ">

            {Array.isArray(jobs) &&
              jobs?.slice(0, 7).map((job) => (
                <div key={job.post_id} className="job-card">
                  {renderJobCard(job)}
                </div>
              ))}

            <div className="flex justify-center items-center group" onClick={handlejobsClick}>
              <div className="company-card flex items-center justify-center p-6 w-[100%] h-[96%] m-2 cursor-pointer ">
                <div className="flex flex-col items-center justify-center">
                  <div className="p-4 bg-bme_blue/10 rounded-full group-hover:bg-bme_blue/20 transition-all duration-300 group-hover:shadow-md">
                    <FaArrowCircleRight className="text-3xl text-bme_blue group-hover:rotate-90 group-hover:scale-110 transition-all duration-500" />
                  </div>
                  <div className="text-center">
                    <p className="m-0 text-2xl font-semibold text-bme_blue tracking-wide">
                      View
                    </p>
                    <p className="m-0 text-xl font-semibold text-bme_blue">
                      All Jobs
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Client_UserHomeJobSection;