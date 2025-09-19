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

  const renderJobCard = (item) => {
    const formattedPostedTime = new Date(
      item.job_post_created_on * 1000
    ).toLocaleDateString("en-GB");
    const imageUrl = jobImageUrls[item.post_id];

    return (
      <div
        className="border rounded-xl p-3 m-2 hover:shadow-lg cursor-pointer bg-bme_white transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        onClick={() => navigateToJobDetails(item.post_id)}
      >
        {/* <img
          src={imageUrl}
          alt={item.company_name}
          onContextMenu={(e) => e.preventDefault()}
          onError={(e) => e.target.src = '/assets/images/defaultImage.jpg'}
          className="h-[200px] w-[280px] mx-auto object-contain rounded transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        /> */}

        <div className="flex justify-center items-center">
          <UserProfileImage fileKey={item.fileKey} imageUrl={imageUrl} name={item.company_name} size={150} fontSize={70} list={true} className="rounded-none" />
        </div>

        <div className="mt-2">
          <div className="flex justify-start mb-2 truncate">
            <span className="font-bold">{item.job_title?.slice(0, 20) || "N/A"} {item.job_title?.length > 20 && ".."}</span>
          </div>
          <div className="flex flex-col justify-start mb-2 truncate">
            <span className="font-bold text-h1 truncate">{item.company_name?.slice(0, 25) || "N/A"} {item.company_name?.length > 25 && ".."}</span>
            <span className="text-sm text-text_grey -mt-1 truncate">{item?.category}</span>
          </div>
          <div className="flex justify-start mb-2 truncate">
            <span className=" w-24 truncate">Package</span>
            <span className="text-base">: {item.Package.length > 15 ? item.Package.slice(0, 15) + ".." : item.Package || "N/A"}</span>
          </div>
          <div className="flex justify-start mb-4 truncate">
            <span className=" w-24 truncate">Posted On</span>
            <span className="text-base">: {formattedPostedTime || "N/A"}</span>
          </div>
          <button className="custom-btn-fill truncate">View more</button>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="max-w-bme p-[3%] md:p-0 mx-auto bg-bme_grey ">
        <h1 className="text-h1 font-bold text-bme_blue mt-7 mb-2 text-left ml-3">
          Jobs
        </h1>
        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {Array.isArray(jobs) &&
              jobs?.slice(0, 7).map((job) => (
                <div key={job.post_id} className="job-card">
                  {renderJobCard(job)}
                </div>
              ))}

            <div className="flex justify-center items-center" onClick={handlejobsClick}>
              <div className="company-card flex items-center justify-center p-3 w-[100%] h-[96%] m-2 cursor-pointer bg-bme_grey transition-transform duration-500 ease-in-out transform hover:scale-[1.015]">
                <p className="m-0 flex items-center text-h1 text-bme_blue underline cursor-pointer">
                  Explore all jobs <FaArrowCircleRight className="ml-2 text-h1" />
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Client_UserHomeJobSection;