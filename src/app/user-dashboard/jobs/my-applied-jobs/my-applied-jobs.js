'use client'

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import LoaderButton from '@/app/components/LoaderButton';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { useRouter } from 'next/navigation';
import React, { useState, useContext, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useParams } from "next/navigation";

const MyJobsApplied = ({ user_id }) => {
  const { user } = useContext(AuthContext);
  const effectiveUserId = user_id || user?.user_id;
  const dashboardBase =
  user?.user_type === "BME_ADMIN"
    ? "/admin-dashboard"
    : "/user-dashboard";


  const router = useRouter();
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const [loading, setLoading] = useState(false)
  const [appliedJobs, setAppliedJobs] = useState([])

  const fetchAppliedJobs = async (targetUserId) => {
    setLoading(true)
    let appliedJobs = []
    let lastEvaluatedKey = ''
    try {
      const response = await apiClient.post(
        '/getUsersAppliedJobs',
        {
          command: 'getUsersAppliedJobs',
          user_id: targetUserId,
          limit: 40
        }
      );
      if (response.data.status === 'success' && response.data.response?.length > 0) {
        appliedJobs = response?.data?.response || []
        setAppliedJobs(appliedJobs)
        lastEvaluatedKey = response?.data?.lastEvaluatedKey || null
        setLastEvaluatedKey(lastEvaluatedKey)
      }

    } catch (error) {
      console.error('Error fetching applied jobs', error);

    } finally {
      setLoading(false)
    }
  };

  //testing field 
 useEffect(() => {
  if (!effectiveUserId) return;
  fetchAppliedJobs(effectiveUserId);
}, [effectiveUserId]);




  // for search and count
  const [allJobs, setAllJobs] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  // useEffect(() => {
  //   const searchJobs = async () => {
  //     if (!searchQuery.trim()) {
  //       setAppliedJobs([]);
  //       setLastEvaluatedKey(null);
  //       return;
  //     }

  //     setIsSearching(true);

  //     try {
  //       const response = await apiClient.post(
  //         '/searchUsersAppliedJobs',
  //         {
  //           command: 'searchUsersAppliedJobs',
  //           user_id: user.user_id,
  //           searchQuery: searchQuery.trim(),
  //           limit: 100,
  //           // lastEvaluatedKey: lastEvaluatedKey || null,
  //         }
  //       );

  //       if (response.data.status === 'success') {
  //         const { response: jobs } = response.data;
  //         setSearchResults(jobs);
  //         setAppliedJobs(jobs);
  //         // setLastEvaluatedKey(response.data.lastEvaluatedKey || null);

  //       } else {
  //         setAppliedJobs([]);
  //       }
  //     } catch (error) {
  //       console.error('Error searching jobs:', error);
  //       toast.error('Error fetching search results');
  //       setAppliedJobs([]);
  //     } finally {
  //       setIsSearching(false);
  //     }
  //   };

  //   if (searchQuery.trim()) {
  //     searchJobs();
  //   } else {
  //     setAppliedJobs([]);
  //   }
  // }, [searchQuery]);

  //search ends here 🏳️🏳️




  //pagination 
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const fetchMoreJobs = async () => {
    if (isFetchingMore || !lastEvaluatedKey) return;
    setIsFetchingMore(true);
    try {
      const response = await apiClient.post('/getUsersAppliedJobs', {
        command: 'getUsersAppliedJobs',
        user_id: effectiveUserId,
        limit: 40,
        lastEvaluatedKey,
      });


      if (response.data.status === 'success') {
        const { response: jobs } = response.data;
        setAllJobs((prevJobs) => [...prevJobs, ...jobs]);
        setAppliedJobs((prevJobs) => [...prevJobs, ...jobs]);
        setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
        let urlsObject = {};
        await Promise.all(jobs.map(async (job) => {
          if (job?.fileKey) {
            try {
              const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: job?.fileKey,
              });
              const img_url = await res.data;
              if (img_url) {
                urlsObject[job.job_post_id] = img_url;
                jobImageUrls[job.job_post_id] = img_url;
              }
            } catch (error) {
              console.error('Error fetching image URL:', error);
            }
          }
        }));
      }
    } catch (error) {
      toast.error('Failed to load more jobs');
    } finally {
      setIsFetchingMore(false);
    }
  };

  useEffect(() => {

    let timeout;
    const handleScroll = () => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (
          !isFetchingMore &&
          lastEvaluatedKey &&
          !searchQuery.trim() &&
          window.innerHeight + document.documentElement.scrollTop + 500 >=
          document.documentElement.offsetHeight
        ) {
          fetchMoreJobs();
        }
      }, 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey]);

  //pagination ends here

  const handleRevoke = async (job) => {
    try {
      const response = await apiClient.post(
        '/revokeJobs',
        {
          command: 'revokeJobs',
          company_id: job.company_id,
          user_id: effectiveUserId,
          post_id: job.job_post_id,
        }
      );

      if (response.data.status === 'success') {
        setAppliedJobs((prevJobs) =>
          prevJobs.filter((item) => job.job_post_id !== item.job_post_id)
        );
        toast.success('Job Revoked. The application has been successfully revoked!');
      } else {
        toast.error(`Failed to revoke job: ${response.data.status_message}`);
      }
    } catch (error) {
      toast.error(`Error revoking job: ${error.message}`);
    }
  };

  const confirmRevoke = (item) => {
    if (window.confirm(`Are you sure you want to revoke the job "${item.job_title}"?`)) {
      handleRevoke(item);
    }
  };

  const handleDetails = (item) => {
    router.push(`/user-dashboard/jobs/my-applied-jobs/details/?jobDetails=${encodeURIComponent(JSON.stringify(item))}`);
  };

  const slugify = (text = "") =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");



    const navigateToCompanyDetails = (item) => {
  if (!item) return;

  sessionStorage.setItem(
    "admin_selected_company",
    JSON.stringify({
      company_id: item.company_id,
      company_name: item.company_name,
    })
  );

  const slug = slugify(item.company_name);

  router.push(`${dashboardBase}/company/${slug}`);
};




  return (
    <div className="p-5 min-h-screen bg-white max-w-bme mx-auto">




      <div className="">
        {loading && (<Loader />)}
        {appliedJobs?.length > 0 ? (
          <>


            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">

              {appliedJobs.map((item) => (
                <div key={item.job_post_id} className="p-4 rounded-lg shadow-md bg-bme_white transition-transform duration-500 ease-in-out transform hover:scale-[1.015]" onClick={
        user?.user_type !== "BME_ADMIN"
          ? () => handleDetails(item)
          : undefined
      }>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-h1 font-semibold ">{item.job_title}</h2>
                    
                  </div>
                  <div className="inline-flex flex-col justify-start mb-2 cursor-pointer w-fit" onClick={(e) => {
                    e.stopPropagation()
                    navigateToCompanyDetails(item);
                  }}>
                    <span className=" text-md mb-2 hover:text-[#075cab]">{item.company_name || "N/A"}</span>
                    <span className="text-sm text-text_grey -mt-1">{item?.company_category}</span>
                  </div>
                  <p className=" text-text_grey mb-1">
                    <strong>City:</strong> {item.company_located_city}
                  </p>
                  <p className=" text-text_grey mb-2">
                    <strong>Package:</strong> {item.Package}
                  </p>
                  {user?.user_type !== "BME_ADMIN" && (
  <div>
    <button
      onClick={(e) => {
        e.stopPropagation();
        handleDetails(item);
      }}
      className="custom-btn w-fit mx-auto mt-4"
    >
      View More
    </button>

    <button
      onClick={(e) => {
        e.stopPropagation();
        confirmRevoke(item);
      }}
      className="custom-btn ml-6"
    >
      Revoke
    </button>
  </div>
)}

                </div>
              ))}
            </div>
            {lastEvaluatedKey && isFetchingMore && (
              <div className="text-center mt-6 flex gap-2 items-center justify-center">
                <LoaderButton />
                <p className="text-text_grey">Loading more jobs...</p>
              </div>
            )}
          </>
        ) : (
          <div className="flex min-h-screen flex-col items-center justify-center bg-bme_white">
            <p className="text-center  mb-2">No jobs applied yet.</p>
            <button
              onClick={() => {
                router.push('/user-dashboard/jobs')
              }}
              className="custom-btn"
            >
              All jobs
            </button>
          </div>

        )}
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default MyJobsApplied;
