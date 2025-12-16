'use client'

import React, { useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import UserProfileImage from "../UI/UserProfileImage";

function CompanyJobs({ company_id }) {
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

  const [loading, setLoading] = useState(true)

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

    if (!user || !usertype) {
      return router.push('/login')
    }
   
    const dashboardPath =
      usertype === "users" ? "/user-dashboard" :
        usertype === "company" ? "/company-dashboard" :
          "/admin-dashboard";

    router.push(`${dashboardPath}/jobs/${post_id}`);
  };



  const fetchJobs = async () => {
    try {
      const res = await apiClient.post(
        "/getCompanyAllJobPosts",
        {
          command: "getCompanyAllJobPosts",
          company_id: company_id,
        }
      );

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
    } finally {
      setLoading(false)
    }
  };

  const renderJobCard = (item) => {
    const formattedPostedTime = new Date(
      item.job_post_created_on * 1000
    ).toLocaleDateString("en-GB");
    const imageUrl = jobImageUrls[item.post_id];

    return (
      <div
        className="border rounded-xl p-4 m-2 hover:shadow-lg cursor-pointer bg-bme_white transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        onClick={() => navigateToJobDetails(item.post_id)}
      >

        {/* <img
          src={imageUrl}
          alt={item.company_name}
          onContextMenu={(e) => e.preventDefault()}
          className="h-[200px] w-[280px] mx-auto object-contain rounded transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        /> */}

        <div className="flex justify-center items-center" onClick={() => { openModal(imageUrl, job.fileKey) }} >
          <UserProfileImage fileKey={item.fileKey} imageUrl={imageUrl} name={item.company_name} size={150} fontSize={70} className="rounded-none" />
        </div>

        <div className="mt-2">
          <div className="flex justify-start mb-2">
            <span className="font-bold text-h1">{item.job_title?.slice(0, 20) || "N/A"} {item.job_title?.length > 20 && ".."}</span>
          </div>
          <div className="flex flex-col justify-start mb-2">
            <span className="font-bold text-h1">{item.company_name?.slice(0, 25) || "N/A"} {item.company_name?.length > 25 && ".."}</span>
            <span className="text-sm text-text_grey -mt-1">{item?.category}</span>
          </div>
          <div className="flex justify-start mb-2">
            <span className=" w-24">Package</span>
            <span className="text-base">: {item.Package || "N/A"}</span>
          </div>
          <div className="flex justify-start mb-4">
            <span className=" w-24">Posted On</span>
            <span className="text-base">: {formattedPostedTime || "N/A"}</span>
          </div>
          <button className="custom-btn-fill">View more</button>
        </div>
      </div>
    );
  };

  if (!loading && jobs?.length === 0) {
  return (
    <div className="min-h-[450px] flex items-center justify-center">
    <div className="max-w-bme mx-auto mt-4 p-8 text-center">
      <div >
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          No jobs yet
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          No job opportunities have been posted yet.
        </p>
      </div>
    </div>
    </div>
  );
}

  return (
    <>
    <div className="min-h-[450px]">
      <div className="max-w-bme mx-auto ">
        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {Array.isArray(jobs) &&
              jobs?.map((job) => (
                <div key={job.post_id} className="job-card">
                  {renderJobCard(job)}
                </div>
              ))}

          </div>
        </div>
      </div>
      </div>
    </>
  );
}

export default CompanyJobs;