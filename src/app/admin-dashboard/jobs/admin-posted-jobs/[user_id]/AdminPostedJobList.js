'use client'

import React, { useContext, useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";

const AdminPostedJobList = ({ jobs, jobImageUrls }) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredJobs, setFilteredJobs] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const user_id = user.user_id
  const [loading, setLoading] = useState(false)
  const [refresh, setRefresh] = useState(false)

  useEffect(() => {
    setFilteredJobs(jobs)
  }, [jobs])


  if (!jobs) {
    return <><div className="flex min-h-[60vh] flex-col items-center my-5">
      <p className="text-center text-h1">No job has been posted yet.</p>
      <button

        className="custom-btn"
      >
        Post a job
      </button>
    </div></>
  }

  useEffect(() => {
    const results = jobs.filter((job) => {
      const jobTitle = job.job_title?.toLowerCase() || "";
      const industryType = job.industry_type?.toLowerCase() || "";
      return (
        jobTitle.includes(searchQuery.toLowerCase()) ||
        industryType.includes(searchQuery.toLowerCase())
      );
    });
    setFilteredJobs(results);
  }, [searchQuery, jobs]);


  const handleSearch = () => {
    if (jobs && jobs?.length > 0) {
      const results = jobs.filter((job) => {
        const jobTitle = job.job_title?.toLowerCase() || "";
        const industryType = job.industry_type?.toLowerCase() || "";
        return (
          jobTitle.includes(searchQuery.toLowerCase()) ||
          industryType.includes(searchQuery.toLowerCase())
        );
      });
      setFilteredJobs(results);
    }
  };

    const navigateToCompanyDetails = (company_id) => {
       
    router.push(`/admin-dashboard/company/${company_id}`);
  };

  const navigateToDetails = (post_id) => {
    router.push(`/admin-dashboard/jobs/${post_id}`);
  };

  const handleEditPress = (post) => {
    router.push(`/admin-dashboard/jobs/edit/?post=${encodeURIComponent(JSON.stringify(post))}`);
 
  };

  const handleDelete = async (post) => {
    const confirm = window.confirm("Are you sure you want to delete this job post? Deleting it will remove all job applications,this action cannot be undone")
    if (confirm) {
      try {
        const response = await apiClient.post(
          "/deleteJobPost",
          {
            command: "deleteJobPost",
            company_id: post.company_id,
            post_id: post.post_id,
          }
        );
        if (response.data.status === "success") {
          toast.success("Job Post Deleted Successfully");
          setRefresh(true)
        } else {
          toast.error(response.data.errorMessage);
        }
      } catch (error) {
        toast.error("Error deleting job post");
      }
    }
  };

  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/company-defaultImage.jpg";
  };


  if (loading) {
    return <Loader />;
  }

  return (
    <div className="w-full mx-auto min-h-screen px-4 py-6 bg-bme_grey">
      <div className="flex justify-center mb-6">

      </div>

      {filteredJobs?.length > 0 ? (
        <>
          <p className=" mb-4 text-text_grey">
            {filteredJobs?.length} jobs found
          </p>
          <div className="
            grid
            grid-cols-1        
            sm:grid-cols-2     
            md:grid-cols-3     
            lg:grid-cols-4
            xl:grid-cols-5
            2xl:grid-cols-6     
            gap-2 sm:gap-3 md:gap-2
          ">

            {filteredJobs.map((job, index) => (
              <div
                key={index}
                className="p-4 bg-bme_white bme-card-border rounded-lg shadow-sm hover:shadow-lg  cursor-pointer transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
                onClick={() => {
                  navigateToDetails(job.post_id)
                }}
              >
                <img
                  src={jobImageUrls[job.post_id] || setDefaultImage(job?.fileKey)}
                  alt={job.job_title}
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-full h-48 object-contain mb-3"
                />
                <div className="flex flex-col">
                  <h2 className="text-h1 font-semibold text-text_grey mb-2">
                    {job.job_title?.slice(0, 25) || "N/A"} {job.job_title?.length > 25 && ".."}
                  </h2>
                  <div className="inline-flex w-fit flex-col justify-start mb-2" onClick={(e) => {
                    e.stopPropagation()
                    navigateToCompanyDetails(job.company_id)
                  }}>
                    <span className="font-bold text-h1">{job.company_name?.slice(0, 25) || "N/A"} {job.company_name?.length > 25 && ".."}</span>
                    <span className="text-sm text-text_grey -mt-1">{job?.category}</span>
                  </div>
                  <div className="flex justify-start mb-2">
                    <span className="font-bold w-28 shrink-0">Package</span>
                    <span className="mr-1">:</span>
            <span> {job.Package?.slice(0, 14) || "N/A"} {job.Package?.length > 14 && ".."}</span>
                  </div>
                  <div className="flex justify-start mb-2">
                    <span className="font-bold w-28 shrink-0">Location</span>
                    <span className="mr-1">:</span>
            <span> {job.company_located_city || "N/A"}</span>
                  </div>
                  <div className="flex justify-start mb-2">
                    <span className="font-bold w-28 shrink-0">Industry type</span>
                    <span className="mr-1">:</span>
            <span> {job.industry_type?.slice(0, 14) || "N/A"} {job.industry_type?.length > 14 && ".."}</span>
                  </div>
                  <div className="flex justify-start space-x-2 mt-3">
                    <button
                      className="custom-btn"
                      onClick={() => navigateToDetails(job.post_id)}
                    >
                      View More
                    </button>
                    <button
                      className="custom-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleEditPress(job)
                      }
                      }
                    >
                      Edit
                    </button>
                    <button
                      className="custom-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(job)
                      }}
                    >
                      Delete
                    </button>

                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="text-text_grey">No jobs found</p>
      )}
      <CustomToastContainer />
    </div>
  );
};

export default AdminPostedJobList;
