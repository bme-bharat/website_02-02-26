"use client"

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import { formatDate } from '@/app/utils/formatDate';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const CompanyJobsAppliedList = ({ post }) => {
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();
  const companyId = post?.company_id;

    useEffect(()=>{
    window.scrollTo({
      top : 0,
      behavior : 'smooth'
    })
  },[])

  useEffect(() => {
    const fetchAppliedJobs = async () => {
      if (companyId && post) {
        try {
          const response = await apiClient.post(
            '/getJobAppliedCandidates',
            {
              command: 'getJobAppliedCandidates',
              company_id: companyId,
              job_title: post.job_title,
            }
          );
          if (response.data && response.data.response) {
            setAppliedJobs(response.data.response);
          } else {
            const errorMsg = response.data.errorMessage || 'No jobs found';
            setError(errorMsg);
          }
        } catch (error) {
          console.error('Error fetching applied jobs:', error);
          toast.error('An error occurred while fetching applied jobs');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchAppliedJobs();
  }, [companyId, post]);


  const handleCardClick = (item) => {
    router.push(`/admin-dashboard/jobs/job-applied-user-details/${item.user_id}`);
  };


  

  const renderJobItem = (item) => (
    <div
      className="p-4 w-full mx-auto bme-card-border rounded-lg mb-4 cursor-pointer bg-bme_white transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
      key={item.user_id}
      onClick={() => handleCardClick(item)}
    >
      <div>
        <div className="flex justify-start mb-2">
          <span className='font-bold'>{item.first_name} {item.last_name}</span>
          <span className="text-sm text-text_grey -mt-1">{item?.user_category}</span>

        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-36 shrink-0">Specialized in</span>
          <span className="mr-1">:</span>
            <span> {item.expert_in || "N/A"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-36 shrink-0">Email</span>
          <span className="mr-1">:</span>
            <span> {item.user_email_id || "N/A"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-36 shrink-0">Phone</span>
          <span className="mr-1">:</span>
            <span> {item.user_phone_number || "N/A"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-36 shrink-0">Applied on</span>
          <span className="mr-1">:</span>
            <span> {formatDate(item.applied_on) || "N/A"}</span>
        </div>

        <div className="w-full flex items-center justify-center mx-auto mt-3">
          <button className="custom-btn">
            View more
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return <div className="text-center mt-10"><Loader /></div>;
  }

  return (
    <div className=" flex flex-col w-full  p-4 bg-bme_grey max-w-bme mx-auto">


      <h1 className="text-center custom-h1 mb-6">
        <span
          className="underline cursor-pointer text-[16px]"
          onClick={() => {
            router.push(`/admin-dashboard/jobs/${post.post_id}`);
          }}
        >
          {post.job_title}{' '}
        </span>
        : All applications

      </h1>
      {appliedJobs?.length === 0 && !error ? (
        <p className='text-center'>No Applied Jobs Found</p>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-3 w-full gap-3 '>
          {appliedJobs.map((job) => renderJobItem(job))}
        </div>
      )}
      {error && <p className="text-red-500 text-center">{error}</p>}
      <div className="w-full flex items-start justify-center mx-auto mt-3 h-[80vh]">
        <button className="custom-btn" onClick={() => {
          router.back()
        }}>
          Back
        </button>
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default CompanyJobsAppliedList;