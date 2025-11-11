'use client'

import React, { useContext, useEffect, useState } from "react";
import {
  allCities,
  domainAndSkills,
  ExperienceType,
  SalaryType,
} from "@/app/constants/Data";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import LoaderButton from "@/app/components/LoaderButton";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import Loader from "@/app/components/Loader";
import Select from "react-select";

const CompanyJobEditScreen = () => {
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const postStr = searchParams.get('post');
  const post = postStr ? JSON.parse(decodeURIComponent(postStr)) : null;
  const router = useRouter();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  if (!post) {
    return <Loader />
  }

  const [jobEditFormData, setJobEditFormData] = useState({
    job_title: post.job_title || "",
    preferred_languages: post.preferred_languages || "",
    industry_type: post.industry_type || "",
    required_qualifications: post.required_qualifications || "",
    job_description: post.job_description || "",
    experience_required: post.experience_required || "",
    speicializations_required: post.speicializations_required || "",
    Package: post.Package || "",
    required_expertise: post.required_expertise ? post.required_expertise.split(',').map(s => s.trim()) : [],
    working_location: post.working_location ? post.working_location.split(',').map(s => s.trim()) : [],
  });


  // domain nd skills setup
  const industry_type = Object.keys(domainAndSkills);
  const required_expertise = jobEditFormData.industry_type ? domainAndSkills[jobEditFormData.industry_type] : [];

  const skillOption = required_expertise.map(skill => ({ label: skill, value: skill }));
  const handleSkillChange = (selectedOptions) => {
    if (selectedOptions.length > 3) {
      toast.error("You can select up to 3 skills only.");
      return;
    }
    setJobEditFormData((prevState) => ({
      ...prevState,
      required_expertise: selectedOptions.map(opt => opt.value),
    }));
  };

  // city setup 
  const cityOptions = allCities.map(city => ({ label: city, value: city }));
  const handleCityChange = (selectedOptions) => {
    if (selectedOptions.length > 5) {
      toast.error("You can select up to 5 cities only.");
      return;
    }
    setJobEditFormData((prevState) => ({
      ...prevState,
      working_location: selectedOptions.map(opt => opt.value),
    }));
  };


  const isFormValid = () => {
    const { job_title, job_description, experience_required, speicializations_required, Package, industry_type, required_qualifications, working_location, required_expertise } = jobEditFormData;

    if (job_title.trim() === "") {
      return "Job title is required";
    }
    if (job_description.trim() === "") {
      return "Job description is required";
    }
    if (experience_required.trim() === "") {
      return "Experience is required";
    }
    if (speicializations_required.trim() === "") {
      return "Specializations is required";
    }
    if (Package.trim() === "") {
      return "Package is required";
    }
    if (industry_type.trim() === "") {
      return "Industry type is required";
    }
    if (required_expertise.length === 0) {
      return "Expertise is required";
    }
    if (working_location.length === 0) {
      return "Working location is required";
    }
    if (required_qualifications.trim() === "") {
      return "Qualification is required";
    }

    return true;
  };

  const handleChange = (key, value) => {
    setJobEditFormData((prevState) => ({
      ...prevState,
      [key]: value,
    }));
  };

  const JobEditHandle = async (e) => {
    e.preventDefault();
    setLoading(true);
    const validationResult = isFormValid();
    if (validationResult !== true) {
      toast.error(validationResult);
      return setLoading(false);
    }
    try {
      const response = await apiClient.post("/updateAJobPost", {
        command: "updateJobPost",
        company_id: post?.company_id,
        post_id: post.post_id,
        job_title: jobEditFormData.job_title.trim(),
        preferred_languages: jobEditFormData.preferred_languages.trim(),
        job_description: jobEditFormData.job_description.trim(),
        experience_required: jobEditFormData.experience_required.trim(),
        speicializations_required: jobEditFormData.speicializations_required.trim(),
        Package: jobEditFormData.Package,
        industry_type: jobEditFormData.industry_type,
        required_qualifications: jobEditFormData.required_qualifications.trim(),
        required_expertise: jobEditFormData.required_expertise.join(", ").trim(),
        working_location: jobEditFormData.working_location.join(", ").trim(),
      });
      if (response.data.status === "success") {
        toast.success(response.data.status_message);
          const cachedJobs = JSON.parse(sessionStorage.getItem("jobList")) || [];
    const updatedJobs = cachedJobs.map(job =>
        job.post_id === post.post_id
            ? { 
                ...job,
                ...jobEditFormData, // spread updated fields
                required_expertise: jobEditFormData.required_expertise.join(", ").trim(),
                working_location: jobEditFormData.working_location.join(", ").trim(),
            }
            : job
    );

    sessionStorage.setItem("jobList", JSON.stringify(updatedJobs));

        setTimeout(() => {
          router.back()
        }, 500);
      }
    } catch (error) {
      setLoading(false);
      toast.error(
        "Network Error: " +
        (error.response?.data?.errorMessage ||
          error.message ||
          "An error occurred")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    const confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue?");
    if (confirm) {
      router.back();
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-bme_grey">
      <h1 className="custom-h1 mb-6 text-center">Edit job</h1>

      <div className="bg-bme_white shadow-md rounded-lg w-full max-w-md sm:max-w-5xl p-6">
        <div className='flex flex-col md:flex-row gap-6'>
          {/* left */}
          <div className='w-full md:w-1/2'>
            {/* Job title */}
            <div className="mb-4">
              <label htmlFor="job_title" className="block mb-2 font-medium text-text_grey">Job title *</label>
              <input
                id="job_title"
                type="text"     
                      autoComplete="off"
                value={jobEditFormData.job_title}
                onChange={(e) => handleChange('job_title', e.target.value)}
                disabled
                className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block mb-2 font-medium text-text_grey"> Required qualification *</label>

              <input
                id="lang"
                type="text"
                           autoComplete="off"
                value={jobEditFormData.required_qualifications}
                onChange={(e) => handleChange('required_qualifications', e.target.value)}
                className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
              />
            </div>

            {/* Experience Dropdown */}
            <div className="mb-4 ">
              <label className="block mb-2 font-medium text-text_grey">Required experience  *</label>

              <select
                name="workExperience"
                value={jobEditFormData.experience_required}
                onChange={(e) => handleChange("experience_required", e.target.value)}
                className="border p-2 rounded w-full bme-input"
                required
              >
                <option value="">Select Work Experience</option>
                {ExperienceType.map((exp) => (
                  <option key={exp.value} value={exp.label}>
                    {exp.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label htmlFor="workingLocation" className="block mb-2 font-medium text-text_grey">
                Working location (Max 5) *
              </label>
              <Select
                isMulti
                options={cityOptions}
                value={cityOptions.filter(opt => jobEditFormData.working_location.includes(opt.value))}
                onChange={handleCityChange}
                placeholder="Select working locations"
                className="my-react-select-container"
                classNamePrefix="my-react-select"
              />
              {jobEditFormData.working_location.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {jobEditFormData.working_location.map((city, idx) => (
                    <span key={idx} className="bg-blue-100 dark:bg-black text-blue-800 dark:text-white px-3 py-1 rounded-full text-sm">
                      {city}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Job description */}
            <div className="mb-4">
              <label htmlFor="job_description" className="block mb-2 font-medium text-text_grey">Job description *</label>
              <textarea
                id="job_description"
                value={jobEditFormData.job_description}
                onChange={(e) => handleChange('job_description', e.target.value)}
                rows={4}
                className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
                required
              />
            </div>

          </div>


          {/* right */}
          <div className='w-full md:w-1/2'>
            <div className="mb-3">
              <label htmlFor="industryType" className="block font-medium text-text_grey mb-2">
                Industry type *
              </label>
              <select
                name="industryType"
                value={jobEditFormData.industry_type}
                onChange={(e) => {
                  handleChange("industry_type", e.target.value)
                  handleChange("required_expertise", [])
                }}
                className="border p-2 rounded w-full bme-input"
                required
              >
                <option value="">Select Industry type</option>
                {industry_type.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>




            <div className="mb-4">
              <label htmlFor="expertIn" className="block mb-2 font-medium text-text_grey">
                Required experitise (Max 3) *
              </label>
              <Select
                isMulti
                options={skillOption}
                value={skillOption.filter(opt => jobEditFormData.required_expertise.includes(opt.value))}
                onChange={handleSkillChange}
                placeholder="Select expertise fields"
                className="my-react-select-container"
                classNamePrefix="my-react-select"
                isDisabled={jobEditFormData.industry_type === ""}
              />
              {jobEditFormData.required_expertise.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {jobEditFormData.required_expertise.map((skill, idx) => (
                    <span key={idx} className="bg-blue-100 dark:bg-black text-blue-800 dark:text-white px-3 py-1 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Specialization Dropdown */}
            <div className="mb-4">
              <label className="block mb-2 font-medium text-text_grey">Required specializations  *</label>
              {/* <CustomDropdown
                        items={Speiciaalization}
                        onSelect={(item) => handleChange('speicializations_required', item.label)}
                        placeholder="Select Specializations"
                    /> */}
              <input
                id="lang"
                type="text"
                           autoComplete="off"
                value={jobEditFormData.speicializations_required}
                onChange={(e) => handleChange('speicializations_required', e.target.value)}
                className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"

              />
            </div>


            {/* Salary Type Dropdown */}
            <div className="mb-4">
              <label className="block mb-2 font-medium text-text_grey">Salary package *</label>
              <select
                name="Package"
                value={jobEditFormData.Package}
                onChange={(e) => handleChange("Package", e.target.value)}
                className="border p-2 rounded w-full bme-input"
                required
              >
                <option value="">Select Expected Salary (LPA)</option>
                {SalaryType.map((salary) => (
                  <option key={salary.value} value={salary.label}>
                    {salary.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Hire Type Dropdown */}
            <div className="mb-4">
              <label className="block mb-2 font-medium text-text_grey">Required langauges</label>
              <input
                id="lang"
                type="text"
                           autoComplete="off"
                value={jobEditFormData.preferred_languages}
                onChange={(e) => handleChange('preferred_languages', e.target.value)}
                className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
              />
            </div>

          </div>

        </div>

        {/* Post Button */}
        <div className="flex gap-2 mt-3">
          <button className="custom-btn" onClick={JobEditHandle} disabled={loading}>

            {loading ? (
              <div className='flex justify-center items-center'>
                <LoaderButton />
                Submitting
              </div>
            ) : (
              <>Submit</>
            )}
          </button>
          <button className="custom-btn ml-2" onClick={(e) => {
            e.stopPropagation()
            handleCancel()
          }}>
            Cancel
          </button>
        </div>
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default CompanyJobEditScreen;