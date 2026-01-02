'use client';
import React, { useState, useEffect, useContext, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LoaderButton from "@/app/components/LoaderButton";
import { AuthContext } from "@/app/context/AuthContext";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import apiClient from "@/app/utils/apiClient";
import Highlighter from "@/app/utils/SearchQueryHighlighter";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import { CustomToastContainer } from "../CustomToastContainer";
import { FaSearch } from "react-icons/fa";
import { FaArrowDown, FaArrowUp } from "react-icons/fa6";
import { toast } from "react-toastify";
import { FiEdit } from "react-icons/fi";
import { MdDeleteOutline } from "react-icons/md";
import Loader from "../Loader";


const JobList = () => {
  const { user } = useContext(AuthContext);
  const user_type = user?.user_type;
  const user_id = user?.company_id || user?.user_id;
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [jobImageUrls, setJobImageUrls] = useState({});
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [resultCount, setResultCount] = useState(0);
  const [isApplying, setIsApplying] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const isMounted = useRef(false);

  // Navigate to job details
  const navigateToJobDetails = (post_id) => {
    sessionStorage.setItem("jobList", JSON.stringify(jobs));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("jobListScroll", window.scrollY);
    sessionStorage.setItem("jobImageUrls", JSON.stringify(jobImageUrls));

    if (user_type) {
      if (user_type === "company") router.push(`/company-dashboard/jobs/${post_id}`);
      else if (user_type === "users") router.push(`/user-dashboard/jobs/${post_id}`);
      else if (user_type === "BME_ADMIN" || user_type === "BME_EDITOR")
        router.push(`/admin-dashboard/jobs/${post_id}`);
      else console.error("User type not recognized");
    }
  };

  const getTimeAgo = (timestamp) => {
    if (!timestamp) return "Not Specified";

    const postedMs = timestamp * 1000;  // seconds → milliseconds
    const postedDate = new Date(postedMs);
    const now = new Date();

    const diffMs = now - postedDate;
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    // Seconds
    if (diffSeconds < 60) return "Just now";

    // Minutes
    if (diffMinutes < 60) return `${diffMinutes} min${diffMinutes > 1 ? "s" : ""} ago`;

    // Hours
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;

    // Days
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

    // Months
    if (diffMonths < 12)
      return `${diffMonths} month${diffMonths > 1 ? "s" : ""} ago`;

    // Years
    return `${diffYears} year${diffYears > 1 ? "s" : ""} ago`;
  };



  const navigateToDetails = (post_id) => {

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/jobs/${post_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/jobs/${post_id}`)
      } else {
        return router.push(`/admin-dashboard/jobs/${post_id}`)
      }
    }
    return router.push('/login');
  };

  const slugify = (text = "") =>
  text.toLowerCase().replace(/\s+/g, "-");

  const navigateToCompanyDetails = (job) => {
    if (!job) return;

     // 🔑 store selected company (IMPORTANT)
  sessionStorage.setItem(
    "admin_selected_company",
    JSON.stringify({
      company_id: job.company_id,
      company_name: job.company_name,
    })
  );

    sessionStorage.setItem("jobList", JSON.stringify(jobs));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("jobListScroll", window.scrollY);
    sessionStorage.setItem("jobImageUrls", JSON.stringify(jobImageUrls));

    const slug = slugify(job.company_name);

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/company/${slug}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/company/${slug}`)
      } else {
        return router.push(`/admin-dashboard/company/${slug}`)
      }
    }
    return router.push('/login');
  };


  const fetchJobs = async (reset = false, query = "") => {
    if (!reset && !lastEvaluatedKey) return;

    reset ? setLoading(true) : setIsFetchingMore(true);

    try {
      const trimmedQuery = query.trim();
      const isSearch = trimmedQuery.length > 0;
      let params = {};
      let endpoint = "";

      if (isSearch) {
        params = { searchQuery: trimmedQuery, command: "searchJobPosts" };
        endpoint = "/searchJobPosts";
      } else {
        params = {
          command: "getAllJobPosts",
          limit: 20,
          lastEvaluatedKey: reset ? null : lastEvaluatedKey,
        };
        endpoint = "/getAllJobPosts";
      }

      if (user_type === "BME_ADMIN") params.access = "BME_ADMIN";

      const response = await apiClient.post(endpoint, params);

      if (response.data.status === "success") {
        const fetchedJobs = response.data.response || [];
        const nextKey = response.data.lastEvaluatedKey || null;
        const updatedJobs = reset ? fetchedJobs : [...jobs, ...fetchedJobs];

        setJobs(updatedJobs);
        setLastEvaluatedKey(nextKey);
        setIsFetchingMoreContext(!!nextKey); // only true if more data exists

        if (reset) setResultCount(response.data.count || fetchedJobs.length);
        fetchJobImages(updatedJobs);
      } else if (response.data.status === "error" && reset) {
        setJobs([]);
        setResultCount(0);
        setIsFetchingMoreContext(false); // no data, hide footer
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      reset ? setLoading(false) : setIsFetchingMore(false);
      // Do NOT reset context here! Otherwise footer disappears
    }
  };

  // Fetch job images
  const fetchJobImages = async (jobsList) => {
    const newUrls = { ...jobImageUrls };

    await Promise.all(
      jobsList.map(async (job) => {
        if (job?.fileKey && !newUrls[job.post_id]) {
          try {
            console.log("👉 FILE KEY:", job.fileKey);

            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: job.fileKey,
              }
            );

            console.log("👉 SIGNED URL API RESPONSE:", res.data);

            const signedUrl =
              typeof res.data === "string"
                ? res.data
                : res.data?.url || res.data?.signedUrl;

            console.log("✅ FINAL SIGNED URL:", signedUrl);

            if (signedUrl) {
              newUrls[job.post_id] = signedUrl;
            }
          } catch (err) {
            console.error("❌ IMAGE FETCH ERROR:", err);
          }
        }
      })
    );

    console.log("🖼️ FINAL jobImageUrls OBJECT:", newUrls);
    setJobImageUrls(newUrls);
  };




  // Restore session storage
  useEffect(() => {
    const shouldReset = searchParams.get("reset") === "true";

    if (shouldReset) {
      sessionStorage.clear();
      setJobs([]);
      setJobImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      fetchJobs(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    const cachedJobs = sessionStorage.getItem("jobList");
    const cachedKey = sessionStorage.getItem("lastEvaluatedKey");
    const cachedScroll = sessionStorage.getItem("jobListScroll");
    const cachedImages = sessionStorage.getItem("jobImageUrls");

    if (cachedJobs) {
      const jobsData = JSON.parse(cachedJobs);
      setJobs(jobsData);
      setLastEvaluatedKey(cachedKey || null);
      setJobImageUrls(cachedImages ? JSON.parse(cachedImages) : {});
      setResultCount(jobsData.length);

      if (cachedScroll) {
        setTimeout(() => {
          window.scrollTo({ top: parseInt(cachedScroll), behavior: "smooth" });
        }, 50);
      }
      fetchJobImages(jobsData);
    } else {
      fetchJobs(true);
    }

    isMounted.current = true;
  }, [user_type, user_id, searchParams]);

  // Applied jobs (user dashboard)
  const fetchAppliedJobs = async () => {
    if (!user) return;
    try {
      const response = await apiClient.post("/getUsersAppliedJobs", {
        command: "getUsersAppliedJobs",
        user_id: user.user_id,
      });
      if (response.data.status === "success" && response.data.response?.length > 0) {
        setAppliedJobs(response.data.response.map((job) => job.post_id));
      }
    } catch (error) {
      console.error("Error fetching applied jobs", error);
    }
  };

  const navigateToContact = () => {
    router.push('/company-dashboard/content/contact');
  }

  useEffect(() => {
    const handleFocus = () => {
      sessionStorage.removeItem("jobList"); // clear cached list
      fetchJobs(true); // fetch fresh jobs from API
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const handleEditPress = (post) => {
    sessionStorage.setItem("jobList", JSON.stringify(jobs));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("jobListScroll", window.scrollY);
    sessionStorage.setItem("jobImageUrls", JSON.stringify(jobImageUrls));

    if (user_type) {
      if (user_type === 'company') {
        return router.push(`/company-dashboard/jobs/edit/?post=${encodeURIComponent(JSON.stringify(post))}`);
      } else if (user_type === 'BME_ADMIN') {
        return router.push(`/admin-dashboard/jobs/edit/?post=${encodeURIComponent(JSON.stringify(post))}`);
      }
    }
    return router.push(`/`);

  };
  useEffect(() => {
    fetchAppliedJobs();
  }, [jobs]);

  const navigateToCreateProfile = () => {
    router.push('/user-dashboard/profile/job-profile/create');
  };

  const applyForJob = async (job) => {
    if (!user) return toast.error("Please log in to apply for the job.");
    setIsApplying(true);
    try {
      const res = await apiClient.post("/applyJobs", {
        command: "applyJobs",
        company_id: job.company_id,
        user_id: user.user_id,
        post_id: job.post_id,
      });
      if (res.data.status === "success") {
        setAppliedJobs((prev) => [...prev, job.post_id]);
        toast.success("Job application successful");
      } else {
        toast.error(
          <div className="flex items-start justify-start flex-col space-y-3">
            <span>{res.data.errorMessage}</span>
            <button
              onClick={navigateToCreateProfile}
              className="custom-btn"
            >
              Create Job Profile
            </button>
          </div>
        );
      }
    } catch (error) {
      toast.error("An error occurred while applying for the job.");
    } finally {
      setIsApplying(false);
    }
  };

  const handleRevoke = async (job) => {
    const userConfirmed = window.confirm("Are you sure you want to revoke this job?");
    if (!userConfirmed) return;
    try {
      const response = await apiClient.post("/revokeJobs", {
        command: "revokeJobs",
        company_id: job.company_id,
        user_id: user.user_id,
        post_id: job.post_id,
      });
      if (response.data.status === "success") {
        setAppliedJobs((prevJobs) => prevJobs.filter((id) => id !== job.post_id));
        toast.success("Job revoked successfully!");
      } else {
        toast.error(`Failed to revoke job: ${response.data.status_message}`);
      }
    } catch (error) {
      toast.error(`Error revoking job: ${error.message}`);
    }
  };

  const handleDelete = async (job) => {
    const confirm = window.confirm(
      "Are you sure you want to delete this job post? This will remove all applications."
    );
    if (!confirm) return;
    try {
      const response = await apiClient.post("/deleteJobPost", {
        command: "deleteJobPost",
        company_id: job.company_id,
        post_id: job.post_id,
      });
      if (response.data.status === "success") {
        toast.success("Job post deleted successfully");
        setJobs((prev) => prev.filter((j) => j.post_id !== job.post_id));
      } else {
        toast.error(response.data.errorMessage || "Failed to delete job post");
      }
    } catch (error) {
      toast.error("Error deleting job post");
    }
  };

  // Infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 200 &&
        !isFetchingMore &&
        lastEvaluatedKey
      ) {
        fetchJobs(false, searchQuery);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFetchingMore, lastEvaluatedKey, jobs, searchQuery]);

  // Scroll button
  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 200);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollButton = () => {
    if (showScrollTop) {
      sessionStorage.clear();
      setJobs([]);
      setJobImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      fetchJobs(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  };

  const handleSearchResults = async (query) => {
    setSearchQuery(query);
    if (query.trim() === "") {
      setJobs([]);
      setLastEvaluatedKey(null);
      setResultCount(0);
      fetchJobs(true);
    } else {
      fetchJobs(true, query);
    }
  };

  return (
    <div className="w-full min-h-screen mx-auto px-4 py-6 bg-bme_grey mb-20 pb-32 relative">
      {/* Top Search Bar Section */}
      <div className="mb-6">
        <div className="relative w-72 max-w-md mx-auto lg:mx-0">
          <input
            type="text"
            placeholder="Search jobs..."
            value={searchQuery}
            onChange={(e) => handleSearchResults(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearchResults(searchQuery);
              if (e.key === "Escape") handleSearchResults("");
            }}
            className="
          p-2 pl-10 
          border border-gray-300 rounded-lg w-full focus:border-gray-200 focus:border-transparent transition-all
        "
          />
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>

        {/* Search results info */}
        <div className="mt-4">
          {loading && <Loader />}

          {user_type !== "BME_ADMIN" && searchQuery && !loading && (
            <p className="text-text_grey">
              {resultCount > 0 ? `${resultCount} jobs found` : "No jobs found"}
            </p>
          )}
          {user_type === "BME_ADMIN" && !loading && (
            <p className="text-text_grey">
              {resultCount > 0 ? `${resultCount} jobs found` : "No jobs found"}
            </p>
          )}

          {/* Desktop-only message for empty state */}
          {jobs?.length === 0 && !loading && !searchQuery && (
            <p className="text-text_grey lg:block hidden">No jobs found</p>
          )}
        </div>
      </div>

      {/* Job Cards Section */}
      <div className="w-full ">
        {jobs?.length > 0 ? (
          <div className="
            grid
            grid-cols-1        
            md:grid-cols-2    
            lg:grid-cols-3
            xl:grid-cols-3
            2xl:grid-cols-4
            gap-2 sm:gap-3 md:gap-2
          ">

            {jobs.map((job) => (
              <div
                key={job.post_id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md  p-2 pt-0 pb-1
                 transition-shadow duration-300 cursor-pointer group hover:scale-[1.016] hover:z-5
                 flex flex-col justify-between overflow-hidden h-[200px]"
                onClick={() => navigateToJobDetails(job.post_id)}
              >
                <div className=" flex flex-col h-full">
                  {/* Company name and time ago */}
                  <div className="flex justify-between items-start mb-3">
                    <div
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateToCompanyDetails(job);
                      }}
                    >
                      <div className="text-gray-700">
                        <Highlighter
                          text={job.company_name}
                          query={searchQuery}
                          className="text-sm "
                          nonHighlightClass="text-sm "
                        />
                      </div>
                    </div>
                    <span className="text-gray-500" style={{ fontSize: "0.75rem", marginTop: "4px" }}>
                      {getTimeAgo(job.job_post_created_on)}
                    </span>
                  </div>

                  {/* Job title */}
                  <span className="text-2xl font-medium text-text_grey mb-2" style={{ position: "relative", bottom: "0.65rem" }}>
                    <Highlighter
                      text={job.job_title}
                      query={searchQuery}
                      className="text-2xl"
                      nonHighlightClass="text-2xl"
                      maxLength={35}
                    />
                  </span>

                  {/* Job details row with logo on right side */}
                  <div className="flex items-center justify-between -mt-2 mb-1 ">
                    {/* Left side: Job details */}
                    <div className="space-y-1">
                      {/* Job type with briefcase icon */}
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-gray-500 mr-2  brightness-50 opacity-60" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                          <path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z" />
                        </svg>
                        <span className="text-gray-600">Full-time</span>
                      </div>

                      {/* Location with location pin icon */}
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-gray-500 mr-2 brightness-50 opacity-60" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-gray-600">
                          <Highlighter className="text-gray-600" nonHighlightClass="text-gray-600" text={job.company_located_city} query={searchQuery} />
                        </span>
                      </div>

                      {/* Salary with credit card icon */}
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-green-600 mr-2 brightness-50 opacity-60" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                          <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                        </svg>
                        <span className="text-gray-600">{job.Package || "N/A"}</span>
                      </div>
                    </div>

                    {/* Right side: Company Logo */}
                    <div
                      className="flex-shrink-0 mr-4"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateToCompanyDetails(job);
                      }}
                    >
                      {jobImageUrls[job.post_id] ? (
                        <img
                          src={jobImageUrls[job.post_id]}
                          alt={job.company_name}
                          className="w-20 h-20 rounded-lg object-contain border"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-gray-100 border flex items-center justify-center">
                          <span className="text-gray-500 text-lg font-bold">
                            {job.company_name?.charAt(0) || "C"}
                          </span>
                        </div>
                      )}
                    </div>


                  </div>

                  {/* Job description */}
                  <p className="text-gray-600 line-clamp-3 flex-grow">
                    {job.job_description?.length > 50
                      ? `${job.job_description.substring(0, 50)}...`
                      : job.job_description || "No description available"}
                  </p>

                  {/* Action buttons row */}
                  <div className="mt-auto flex justify-between items-center">
                    {/* Left side - Apply/Edit buttons */}
                    <div className="flex items-center space-x-3">
                      {user_type === "users" && !appliedJobs?.includes(job.post_id) ? (
                        <button
                          type="button"
                          disabled={isApplying}
                          className={`px-6 py-1 border border-black text-black font-semibold rounded-lg 
                          hover:bg-blue-50 hover:text-blue-700 hover:border-blue-500 transition-colors
                          ${isApplying ? "opacity-50 cursor-not-allowed" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isApplying) return;
                            setIsApplying(true);
                            applyForJob(job).finally(() => setIsApplying(false));
                          }}
                        >
                          {isApplying ? "Apply Job" : "Apply Job"}
                        </button>
                      ) : user_type === "users" && appliedJobs?.includes(job.post_id) ? (
                        <button
                          type="button"
                          className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRevoke(job);
                          }}
                        >
                          Revoke
                        </button>
                      ) : user_type === "company" && job.company_id === user_id ? (
                        <button
                          className="px-6 py-1 border border-blue-600 text-black font-semibold rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors"
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditPress(job);
                          }}
                        >
                          Edit
                        </button>
                      ) : null}
                    </div>

                    {/* Right side - Admin buttons or View More */}
                    <div className="flex items-center space-x-3">
                      {user_type === "BME_ADMIN" ? (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              sessionStorage.setItem("jobList", JSON.stringify(jobs));
                              sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
                              sessionStorage.setItem("jobListScroll", window.scrollY);
                              sessionStorage.setItem("jobImageUrls", JSON.stringify(jobImageUrls));
                              router.push(`/admin-dashboard/jobs/my-jobs-applied/${job.post_id}`);
                            }}
                            className="px-4 py-2 border border-black text-black font-semibold rounded-lg hover:text-blue-500 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                          >
                            All applications
                          </button>

                          <button
                            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditPress(job);
                            }}
                          >
                            <FiEdit className="text-gray-600" />
                          </button>

                          <button
                            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(job);
                            }}
                          >
                            <MdDeleteOutline className="text-red-600" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="text-blue-600 hover:text-blue-800 font-medium text-md mt-4 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          view more...
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !loading && !searchQuery && (
            <div className="text-center py-12">
              <p className="text-text_grey text-lg">No jobs found</p>
            </div>
          )
        )}

        {showScrollTop && (
          <button
            onClick={handleScrollButton}
            className="fixed z-[100] rounded-full bg-gray-100 shadow-lg hover:scale-105 transition cursor-pointer 
         bottom-16 right-4 md:bottom-6 md:right-4"
            title="Scroll to Top"
          >
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 36 36">
                <path
                  d="M18 2 
         a 16 16 0 1 1 0 32 
         a 16 16 0 1 1 0 -32"
                  fill="none"
                  stroke="#1f1f27"
                  strokeWidth="2"
                />
                <path
                  d="M18 2 
         a 16 16 0 1 1 0 32"
                  fill="none"
                  stroke="#1f1f27"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="80"
                  strokeDashoffset="20"
                />
              </svg>

              <svg width="26" height="26" viewBox="0 0 24 24">
                <path
                  d="M6 14 L12 8 L18 14"
                  fill="none"
                  stroke="#075cab"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="100%" stopColor="#1e40af" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </button>
        )}
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default JobList;

















