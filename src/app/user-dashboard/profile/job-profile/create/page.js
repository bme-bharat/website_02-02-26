'use client'

import React, { useState, useContext } from "react";
import { useEffect } from "react";
import {
  DomainStrengthType,
  EmploymentType,
  ExperienceType,
  LanguagesType,
  NoticePeriodType,
  SalaryType,
  industryType,
  ShiftType,
  allCities,
  domainAndSkills,
} from "@/app/constants/Data";
import { toast } from "react-toastify";
import axios from "axios";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Link from "next/link";
import Select from "react-select";


const MyJobProfileCreate = () => {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const userId = user.user_id;


  const [pdfFile, setPdfFile] = useState('');
  const [postData, setPostData] = useState({
    expert_in: [],
    industry_type: "",
    domain_strength: "",
    work_experience: "",
    preferred_cities: [],
    expected_salary: "",
    education_qualifications: "",
    college: "",
    languages: "",
    resume_key: "",
  });

  const handleInputChange = (key, value) => {
    setPostData((prevState) => ({
      ...prevState,
      [key]: value,
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error("File must be a pdf.");
      } else if (file.size > 5 * 1024 * 1024) {
        // 200 KB limit
        toast.error("File size must be less than 5 MB.");
        event.target.value = ""
        return;
      }
      setPdfFile(file);
    }
  };

  // domain nd skills setup
  const industry_type = Object.keys(domainAndSkills);
  const expert_in = postData.industry_type ? domainAndSkills[postData.industry_type] : [];

  const skillOption = expert_in.map(skill => ({ label: skill, value: skill }));
  const handleSkillChange = (selectedOptions) => {
    if (selectedOptions.length > 3) {
      toast.error("You can select up to 3 skills only.");
      return;
    }
    setPostData((prevState) => ({
      ...prevState,
      expert_in: selectedOptions.map(opt => opt.value),
    }));
  };


  // city setup 
  const cityOptions = allCities.map(city => ({ label: city, value: city }));
  const handleCityChange = (selectedOptions) => {
    if (selectedOptions.length > 5) {
      toast.error("You can select up to 5 cities only.");
      return;
    }
    setPostData((prevState) => ({
      ...prevState,
      preferred_cities: selectedOptions.map(opt => opt.value),
    }));
  };


  const uploadFile = async (file) => {
    if (!file) {
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size exceeds 5 MB.");
      return;
    }
    const fileSize = file.size
    const fileType = file.type
    try {
      const res = await apiClient.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        headers: {
          'Content-Type': fileType,
          'Content-Length': fileSize
        },
      });
      if (res.data.status === "success") {
        let url = res.data.url
        const uploadFile = await axios.put(url, file, {
          headers: {
            "Content-Type": fileType
          }
        })
        if (uploadFile.status === 200) {
          // toast.success('File uploaded successfuly')
          return res.data.fileKey
        }
      } else {
        toast.error(res.data.errorMessage)
      }
    } catch (error) {
      toast.error('An error occurred during file upload.');
      throw error;
    }
  };


  const handlePostSubmission = async (e) => {
    e.preventDefault();



    if (!postData.industry_type) {
      toast.error("Industry type is required.");
      return;
    }
    if (!postData.education_qualifications) {
      toast.error("Educational qualifications are required.");
      return;
    }
    if (postData.expert_in.length === 0) {
      toast.error("Expertise field is required.");
      return;
    }
    if (!postData.domain_strength) {
      toast.error("Domain strength is required.");
      return;
    }
    if (!postData.work_experience) {
      toast.error("Work experience is required.");
      return;
    }
    if (postData.preferred_cities.length === 0) {
      toast.error("Preferred cities are required.");
      return;
    }
    if (!postData.expected_salary) {
      toast.error("Expected salary is required.");
      return;
    }

    const pdfFileKey = pdfFile ? await uploadFile(pdfFile) : "";
    if (!pdfFileKey) {
      toast.error("User resume is required");
      return;
    }

    try {
      const postPayload = {
        command: "createJobProfile",
        user_id: userId,
        industry_type: postData.industry_type.trim(),
        expert_in: postData.expert_in.join(", ").trim(),
        domain_strength: postData.domain_strength.trim(),
        work_experience: postData.work_experience.trim(),
        preferred_cities: postData.preferred_cities.join(", ").trim(),
        expected_salary: postData.expected_salary.trim(),
        education_qualifications: postData.education_qualifications.trim(),
        college: postData.college.trim(),
        languages: postData.languages.trim(),
        resume_key: pdfFileKey,
      };

      const res = await apiClient.post("/createJobProfile", postPayload);
      if (res.data.status === "success") {
        toast.success("Job profile created successfully");
        setTimeout(() => {
          router.push(`/user-dashboard/profile/job-profile`)
        }, 500);
      } else {
        toast.error("Your job profile already exists!");
      }
    } catch (error) {
      toast.error("Error! Please check your internet connection.");
    }
  };

  const handleCancel = () => {
    let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ")
    if (confirm) {
      router.back()
    }
  }

  return (
    <div className="max-w-bme w-full mt-10 min-h-screen mx-auto">
      <h1 className="custom-h1 my-8 text-center">
        Create your job profile
      </h1>

      <form
        className="max-w-bme w-[80%] md:grid md:grid-cols-2 md:w-[80%] gap-10 mx-auto"
        onSubmit={handlePostSubmission}
      >
        <div>
          <div className="mb-3">
            <label htmlFor="industryType" className="block font-medium text-text_grey mb-2">
              Industry type *
            </label>
            <select
              name="industryType"
              value={postData.industry_type}
              onChange={(e) => {
                handleInputChange("industry_type", e.target.value)
                handleInputChange("expert_in", [])
              }}
              className="border p-2 rounded w-full bme-input"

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
              Expert in (Max 3) *
            </label>
            <Select
              isMulti
              options={skillOption}
              value={skillOption.filter(opt => postData.expert_in.includes(opt.value))}
              onChange={handleSkillChange}
              placeholder="Select expertise fields"
              className="my-react-select-container"
              classNamePrefix="my-react-select"
              isDisabled={postData.industry_type === ""}
            />
            {postData.expert_in.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {postData.expert_in.map((skill, idx) => (
                  <span key={idx} className="bg-blue-100 dark:bg-black text-blue-800 dark:text-white px-3 py-1 rounded-full text-sm">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="workExperience" className="block font-medium text-text_grey mb-2">
              Work experience *
            </label>
            <select
              name="workExperience"
              value={postData.work_experience}
              onChange={(e) => handleInputChange("work_experience", e.target.value)}
              className="border p-2 rounded w-full bme-input"

            >
              <option value="">Select Work Experience</option>
              {ExperienceType.map((exp) => (
                <option key={exp.value} value={exp.label}>
                  {exp.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label htmlFor="expected_salary" className="block font-medium text-text_grey mb-2">
              Expected salary (LPA) *
            </label>
            <select
              name="expected_salary"
              value={postData.expected_salary}
              onChange={(e) => handleInputChange("expected_salary", e.target.value)}
              className="border p-2 rounded w-full bme-input"

            >
              <option value="">Select Expected Salary (LPA)</option>
              {SalaryType.map((salary) => (
                <option key={salary.value} value={salary.label}>
                  {salary.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label htmlFor="resume" className="block mb-2 font-medium text-text_grey">
              Upload CV *
            </label>
            <input
              type="file"
                autoComplete="off"
              accept=".pdf"
              onChange={handleFileChange}
              className=" border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
              id="resume"
            />
          </div>
        </div>

        <div>
          <div className="mb-4">
            <label htmlFor="education_qualifications" className="block mb-2 font-medium text-text_grey">
              Educational qualifications *
            </label>
            <input
              type="text"
                autoComplete="off"
              placeholder="Enter your educational qualifications"
              className=" border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
              value={postData.education_qualifications}
              onChange={(e) => handleInputChange("education_qualifications", e.target.value)}
              id="education_qualifications"
            />
          </div>

          <div className="mb-3">
            <label htmlFor="domainStrength" className="block font-medium text-text_grey mb-2">
              Domain strength *
            </label>
            <select
              name="domainStrength"
              value={postData.domain_strength}
              onChange={(e) => handleInputChange("domain_strength", e.target.value)}
              className="border p-2 rounded w-full bme-input"

            >
              <option value="">Select Domain Strength</option>
              {DomainStrengthType.map((domain) => (
                <option key={domain.value} value={domain.label}>
                  {domain.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label htmlFor="preferredCities" className="block mb-2 font-medium text-text_grey">
              Preferred cities (Max 5) *
            </label>
            <Select
              isMulti
              options={cityOptions}
              value={cityOptions.filter(opt => postData.preferred_cities.includes(opt.value))}
              onChange={handleCityChange}
              placeholder="Select preferred cities"
              className="my-react-select-container"
              classNamePrefix="my-react-select"
            />
            {postData.preferred_cities.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {postData.preferred_cities.map((city, idx) => (
                  <span key={idx} className="bg-blue-100 dark:bg-black text-blue-800 dark:text-white px-3 py-1 rounded-full text-sm">
                    {city}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="languages" className="block mb-2 font-medium text-text_grey">
              Languages known
            </label>
            <input
              type="text"
                autoComplete="off"
              placeholder="Languages known (comma separated)"
              className=" border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
              value={postData.languages}
              onChange={(e) => handleInputChange("languages", e.target.value)}
              id="languages"
            />
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <button type="submit" className="custom-btn w-fit px-3">
            Submit profile
          </button>
          <Link href={"/user-dashboard/profile"}>
            <button className="custom-btn ml-2" onClick={() => {
              handleCancel()
            }}>
              Cancel
            </button>
          </Link>
        </div>
      </form>
      <CustomToastContainer />
    </div>
  );
};

export default MyJobProfileCreate;