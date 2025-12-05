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




  const navigateToCompanyDetails = (company_id) => {
    sessionStorage.setItem("jobList", JSON.stringify(jobs));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("jobListScroll", window.scrollY);
    sessionStorage.setItem("jobImageUrls", JSON.stringify(jobImageUrls));

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/company/${company_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/company/${company_id}`)
      } else {
        return router.push(`/admin-dashboard/company/${company_id}`)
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
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: job.fileKey,
              }
            );
            if (res.data) newUrls[job.post_id] = res.data;
          } catch (error) {
            console.error("Error fetching job image URL:", error);
          }
        }
      })
    );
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
    <div className="max-w-bme w-full min-h-screen mx-auto px-4 py-6 bg-bme_grey mb-20 pb-32 relative">
      {/* Search */}
      <div className="relative mb-4 w-full md:w-80">
        <input
          type="text"
          placeholder="Search jobs..."
          value={searchQuery}
          onChange={(e) => handleSearchResults(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearchResults(searchQuery);
            if (e.key === "Escape") handleSearchResults("");
          }}
          className="p-2 pl-10 border rounded w-full"
        />
        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      </div>

      {loading && <Loader />}

      {user_type !== "BME_ADMIN" && searchQuery && !loading && (
        <p className="mb-4 text-text_grey">
          {resultCount > 0 ? `${resultCount} jobs found` : "No jobs found"}
        </p>
      )}



      {user_type === "BME_ADMIN" && !loading && (
        <p className="mb-4 text-text_grey">
          {resultCount > 0 ? `${resultCount} jobs found` : "No jobs found"}
        </p>
      )}
      {/* Job list */}
      {jobs?.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {jobs.map((job) => (
            <div
              key={job.post_id}
              className="p-4 bg-bme_white bme-card-border rounded-lg shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015] min-h-[400px] cursor-pointer"
              onClick={() => navigateToJobDetails(job.post_id)}
            >
              <div className="flex justify-center items-center">
                <UserProfileImage
                  fileKey={job.fileKey}
                  imageUrl={jobImageUrls[job.post_id]}
                  list={true}
                  name={job.company_name}
                  size={150}
                  fontSize={70}
                  className="rounded-none"
                />
              </div>

              <div className="flex flex-col mt-4">
                <h2 className="text-h1 font-semibold text-text_grey mb-2">
                  <Highlighter text={job.job_title} query={searchQuery} maxLength={25} />
                </h2>

                <div
                  className="inline-flex w-fit flex-col justify-start mb-2 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateToCompanyDetails(job.company_id);
                  }}
                >
                  <span className="font-bold text-h1">
                    <Highlighter text={job.company_name} query={searchQuery} maxLength={25} />
                  </span>
                  <span className="text-sm text-text_grey -mt-1">
                    <Highlighter text={job.category} query={searchQuery} />
                  </span>
                </div>

                <div className="flex justify-start mb-2">
                  <span className="font-bold w-28 shrink-0">Package</span>
                  <span className="mr-1">:</span>
                  <span>
                    {job.Package?.slice(0, 14) || "N/A"} {job.Package?.length > 14 && ".."}
                  </span>
                </div>

                <div className="flex justify-start mb-2">
                  <span className="font-bold w-28 shrink-0">Location</span>
                  <span className="mr-1">:</span>
                  <span>
                    <Highlighter text={job.company_located_city} query={searchQuery} />
                  </span>
                </div>

                <div className="flex justify-start mb-2">
                  <span className="font-bold w-28 shrink-0">Industry type</span>
                  <span className="mr-1">:</span>
                  <span>
                    {job.industry_type?.slice(0, 14) || "N/A"}{" "}
                    {job.industry_type?.length > 14 && ".."}
                  </span>
                </div>

                {user_type === "BME_ADMIN" && (
                  <div className="flex justify-start space-x-3 mt-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();

                        // Save current state
                        sessionStorage.setItem("jobList", JSON.stringify(jobs));
                        sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
                        sessionStorage.setItem("jobListScroll", window.scrollY);
                        sessionStorage.setItem("jobImageUrls", JSON.stringify(jobImageUrls));

                        // Navigate to the applications page
                        router.push(`/admin-dashboard/jobs/my-jobs-applied/${job.post_id}`);
                      }}
                      className="custom-btn"
                    >
                      All applications
                    </button>

                    <button
                      className="custom-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditPress(job);
                      }}
                    >
                      <FiEdit />
                    </button>

                    <button
                      className="custom-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(job);
                      }}
                    >
                      <MdDeleteOutline />
                    </button>
                  </div>
                )}



                {user_type !== "BME_ADMIN" && (
                  <div className="flex justify-start space-x-3 mt-3">
                    <button className="custom-btn" onClick={() => { navigateToJobDetails(job.post_id) }}>
                      View More
                    </button>

                    {user_type === "users" &&
                      (appliedJobs?.includes(job.post_id) ? (
                        <button
                          type="button"
                          className="custom-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRevoke(job);
                          }}
                        >
                          Revoke
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="custom-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            applyForJob(job);
                          }}
                        >
                          Apply Job
                        </button>
                      ))}

                    {user_type === "company" && job.company_id === user_id && (
                      <button
                        className="custom-btn"
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditPress(job);
                        }}
                      >
                        Edit
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (

        !loading && !searchQuery && <p className="text-text_grey">No jobs found</p>
      )}






      {showScrollTop && (
        <button
          onClick={handleScrollButton}
          className="fixed z-[100] p-4 rounded-full bg-blue-500 text-white text-2xl shadow-lg hover:bg-blue-600 transition cursor-pointer 
               bottom-16 right-4 md:bottom-6 md:right-4"
          title="Scroll to Top"
        >
          <FaArrowUp />
        </button>
      )}




      <CustomToastContainer />
    </div>
  );
};

export default JobList;

















