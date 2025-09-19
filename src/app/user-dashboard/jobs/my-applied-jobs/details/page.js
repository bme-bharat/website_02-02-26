'use client'

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { formatDate } from '@/app/utils/formatDate';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect } from 'react';


const MyjobsAppliedDetails = () => {
  const router = useRouter()
  const searchParams = useSearchParams()

  const jobStr = searchParams.get('jobDetails')
  const jobDetails = jobStr ? JSON.parse(decodeURIComponent(jobStr)) : null;

    const navigateToJobDetails = (post_id) => {
 
    router.push(`/user-dashboard/jobs/${post_id}`);
  };

  if (!jobDetails) {
    return <div className="text-center text-text_grey">No job details available.</div>;
  }

  return (

    <div className="max-w-bme mx-auto py-5 bg-bme_grey min-h-screen flex flex-col items-center">
      <h1 className="custom-h1 mb-6 text-center ">
        <span onClick={() => {
          navigateToJobDetails(jobDetails.job_post_id)
        }} className='underline custom-h1 hover:cursor-pointer'>{jobDetails.job_title}</span>
        - {jobDetails.company_name} ({jobDetails?.company_category})
      </h1>

      <div className="grid grid-cols-1 max-w-5xl w-[95%] sm:w-full mx-auto sm:grid-cols-2 gap-2 p-6 shadow-lg rounded-lg bg-bme_white">
        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0">Industry type</span>
          <span className="mr-1">:</span>
            <span> {jobDetails.industry_type || "Not Specified"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0"> Required qualification </span>
          <span className="mr-1">:</span>
            <span> {jobDetails.required_qualifications || "Not Specified"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0">Required expertise</span>
          <span className="mr-1">:</span>
            <span> {jobDetails.required_expertise || "Not Specified"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0">Required experience</span>
          <span className="mr-1">:</span>
            <span> {jobDetails.experience_required || "Not Specified"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0"> Required specializations</span>
          <span className="mr-1">:</span>
            <span> {jobDetails.speicializations_required || "Not Specified"}</span>
        </div>

        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0">Work location</span>
          <span className="mr-1">:</span>
            <span> {jobDetails.working_location || "Not Specified"}</span>
        </div>

        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0">Salary package</span>
          <span className="mr-1">:</span>
            <span> {jobDetails.Package || "Not Specified"}</span>
        </div>

        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0">Required Languages</span>
          <span className="mr-1">:</span>
            <span> {jobDetails.preferred_languages || "Not Specified"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0">Job post created on </span>
          <span className="mr-1">:</span>
            <span> {formatDate(jobDetails.job_post_created_on) || "Not Specified"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <span className="font-bold w-48 shrink-0">Applied on</span>
          <span className="mr-1">:</span>
            <span> {formatDate(jobDetails.applied_on) || "Not Specified"}</span>
        </div>
        <div className="flex justify-start mb-2">
          <p style={{ whiteSpace: "pre-wrap" }}>{jobDetails.job_description || "Not Specified"}</p>
        </div>


      </div>
      <div>
        <button className='custom-btn mt-4 mx-auto bg-bme_white' onClick={() => {
            const confirmBack = window.confirm("Are you sure you want to go back?");
            if (confirmBack) {
              router.back();
            }
        }}>Back</button>
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default MyjobsAppliedDetails;
