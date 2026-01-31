'use client'

import React, { useState, useEffect, useContext, useRef  } from "react";
import { toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

import {
  DomainStrengthType,
  ExperienceType,
  SalaryType,
  allCities,
  domainAndSkills,
} from "@/app/constants/Data";

import axios from "axios";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Select from "react-select";

const MyJobProfileEdit = () => {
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

  const userid = user.user_id;
  const [pdfFile, setPdfFile] = useState(null);
  const [brochureKey, setBrochureKey] = useState(null);
  const [fileRemoved, setFileRemoved] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitBtnRef = useRef(null);



  const [postData, setPostData] = useState({
    first_name: "",
    last_name: "",
    user_email_id: "",
    user_phone_number: "",
    gender: "",
    industry_type: "",
    expert_in: [],
    domain_strength: "",
    work_experience: "",
    preferred_cities: [],
    expected_salary: "",
    education_qualifications: "",
    college: "",
    languages: "",
  });

  useEffect(() => {
    const getJobProfiles = async () => {
      try {
        const response = await apiClient.post("/getJobProfiles", {
          command: "getJobProfiles",
          user_id: userid,
        });

        if (response.data.response && response.data.response[0]) {
          const profile = response.data.response[0];
          setBrochureKey(profile?.resume_key || "");
          setPostData({
            ...profile,
            expert_in: profile.expert_in ? profile.expert_in.split(',') : [],
            preferred_cities: profile.preferred_cities ? profile.preferred_cities.split(',') : [],
          });
        }
      } catch (error) {
        console.error("Error fetching job profiles:", error);
      }
    };

    if (userid) getJobProfiles();
  }, [userid]);

  const handleInputChange = (key, value) => {
    setPostData((prev) => ({ ...prev, [key]: value }));
  };

  const industry_type = Object.keys(domainAndSkills);
  const expert_in = postData.industry_type ? domainAndSkills[postData.industry_type] : [];
  const skillOption = expert_in.map(skill => ({ label: skill, value: skill }));

  const handleSkillChange = (selectedOptions) => {
    if (selectedOptions.length > 3) {
      toast.error("You can select up to 3 skills only.");
      return;
    }
    setPostData(prev => ({
      ...prev,
      expert_in: selectedOptions.map(opt => opt.value),
    }));
  };

  const cityOptions = allCities.map(city => ({ label: city, value: city }));
  const handleCityChange = (selectedOptions) => {
    if (selectedOptions.length > 5) {
      toast.error("You can select up to 5 cities only.");
      return;
    }
    setPostData(prev => ({
      ...prev,
      preferred_cities: selectedOptions.map(opt => opt.value),
    }));
  };

  const handleFileChange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    toast.error("File size must be less than 5 MB.");
    return;
  }

  setFileRemoved(false);
  setPdfFile(file);

  const uploadingToast = toast.loading("Uploading resume...");

  try {
    const uploadedKey = await handleUploadFile(file);
    setBrochureKey(uploadedKey);
    setPdfFile(null); // clear temp file
    toast.update(uploadingToast, {
      render: "Resume uploaded",
      type: "success",
      isLoading: false,
      autoClose: 2000,
    });
  } catch {
    toast.update(uploadingToast, {
      render: "Upload failed",
      type: "error",
      isLoading: false,
      autoClose: 2000,
    });
  }
};



  const deleteFileFromS3 = async (key) => {
    try {
      const response = await apiClient.post('/deleteFileFromS3', {
        command: 'deleteFileFromS3',
        key: key,
      });
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  };



  const handleUploadFile = async (file) => {
    if (!file) return;

    if (brochureKey) {
      await deleteFileFromS3(brochureKey)
    }

    const fileSize = file.size;
    const fileType = file.type;

    const res = await apiClient.post('/uploadFileToS3', {
      command: 'uploadFileToS3',
      headers: {
        'Content-Type': fileType,
        'Content-Length': fileSize
      },
    });

    if (res.data.status === "success") {
      const uploadFile = await axios.put(res.data.url, file, {
        headers: { "Content-Type": fileType }
      });

      if (uploadFile.status === 200) {
  setBrochureKey(res.data.fileKey);
  setPdfFile(null); // 🔥 clear selected file


  return res.data.fileKey;
}

    }
  };

  const handleResume = async (ResumeKey) => {
    try {
      const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
        key: ResumeKey,
      });
      if (response.data) {
        window.open(response.data, '_blank');
      }
    } catch (error) {
      console.error("Error fetching Resume URL:", error);
    }
  };

  const handlePostSubmission = async (event) => {
    
    event.preventDefault();

    
  
if (submitBtnRef.current) {
  submitBtnRef.current.disabled = true;
}

    if (!postData.industry_type) {
      toast.error("Industry type is required.");
      return;
    }
    if (!postData.education_qualifications) {
      toast.error("Education qualifications are required.");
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
  setIsSubmitting(true);





    try {
      const documentFileKey = pdfFile
        ? await handleUploadFile(pdfFile)
        : brochureKey;

      if (!documentFileKey) {
        toast.error("User resume is required.");
        return;
      }
      const postPayload = {
        command: "updateJobProfile",
        user_id: userid,
        first_name: postData.first_name.trim(),
        last_name: postData.last_name.trim(),
        user_email_id: postData.user_email_id.trim(),
        user_phone_number: postData.user_phone_number.trim(),
        gender: postData.gender.trim(),
        industry_type: postData.industry_type.trim(),
        domain_strength: postData.domain_strength.trim(),
        work_experience: postData.work_experience.trim(),
        expected_salary: postData.expected_salary.trim(),
        education_qualifications: postData.education_qualifications.trim(),
        expert_in: Array.isArray(postData.expert_in) ? postData.expert_in.join(", ") : postData.expert_in,
        preferred_cities: Array.isArray(postData.preferred_cities) ? postData.preferred_cities.join(", ") : postData.preferred_cities,
        college: postData.college.trim(),
        languages: postData.languages.trim(),
        resume_key: documentFileKey || brochureKey,
      };

      const res = await apiClient.post("/updateJobProfile", postPayload);


      if (res.data.status === "success") {
        toast.success("Your job profile has been successfully updated.");
        setTimeout(() => {
          router.push("/user-dashboard/profile/job-profile");
        }, 2000);
      } else {
        toast.error("Job profile does not Exists!");
      }
    } catch (error) {
      toast.error("Failed to submit post.");
      console.error("Submission error:", error);
    }finally {
  setIsSubmitting(false);
}
  };


  const getFileNameFromKey = (key) => {
  if (!key) return "";
  return key.split('/').pop();
};





  const handleRemoveResume = async () => {
    setPdfFile(null);
    setFileRemoved(true)

    setBrochureKey("")
  };

  return (
    <div className="bg-[#f5f5f5] min-h-[calc(100vh-64px)] flex flex-col mb-2">
  <h1 className="text-2xl md:text-3xl font-bold text-gray-800 text-center my-6 md:my-8">Edit Your Job Profile</h1>

  <form className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 md:w-[80%] mx-auto" onSubmit={handlePostSubmission}>
    <div className="space-y-6">
      {/* Industry type */}
      <div className="flex flex-col">
        <label className="font-semibold text-gray-700 mb-2 text-sm md:text-base">Industry type *</label>
        <select
          className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          value={postData.industry_type}
          onChange={(e) => {
            handleInputChange("industry_type", e.target.value);
            handleInputChange("expert_in", []);
          }}
        >
          <option value="">Select Industry Type</option>
          {industry_type.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      {/* Skills */}
      <div className="flex flex-col">
        <label className="font-semibold text-gray-700 mb-2 text-sm md:text-base">Expert in (Max 3) *</label>
        <Select
          isMulti
          options={skillOption}
          value={skillOption.filter(opt => postData.expert_in.includes(opt.value))}
          onChange={handleSkillChange}
          className="react-select-container"
          classNamePrefix="react-select"
          placeholder="Select expertise fields"
          isDisabled={!postData.industry_type}
        />
        <div className="flex flex-wrap gap-2 mt-3">
          {postData.expert_in.map((skill, idx) => (
            <span key={idx} className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded-full text-sm font-medium">
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Education */}
      <div className="flex flex-col">
        <label className="font-semibold text-gray-700 mb-2 text-sm md:text-base">Education qualifications *</label>
        <input
          type="text"
          autoComplete="off"
          className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          value={postData.education_qualifications}
          onChange={(e) => handleInputChange("education_qualifications", e.target.value)}
        />
      </div>

      {/* Resume */}
      <div className="flex flex-col">
  <label className="font-semibold text-gray-700 mb-2 text-sm md:text-base">
    Upload CV *
  </label>

  {(brochureKey || pdfFile) ? (
    <div className="flex flex-col gap-2">
  {/* Buttons row */}
  <div className="flex flex-col sm:flex-row gap-3 items-center">
    <button
      type="button"
      onClick={() => {
        if (brochureKey) {
          handleResume(brochureKey);
        } else {
          const fileURL = URL.createObjectURL(pdfFile);
          window.open(fileURL, "_blank");
        }
      }}
      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2.5 rounded-lg font-medium transition-colors"
    >
      View Resume
    </button>

    <button
      type="button"
      onClick={handleRemoveResume}
      className="text-red-500 hover:text-red-700 px-4 py-2.5 rounded-lg font-medium transition-colors border border-red-300 hover:border-red-500"
    >
      Remove
    </button>
  </div>

  {/* File name below buttons */}
  {(pdfFile || brochureKey) && (
  <div className="mt-3 flex items-center">
    <span className="text-base md:text-lg font-medium text-center break-all">
      {pdfFile ? pdfFile.name : getFileNameFromKey(brochureKey)}
    </span>
  </div>
)}


</div>

  ) : (
    <div className="relative">
      <input
        type="file"
        accept=".pdf"
        autoComplete="off"
        onChange={handleFileChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors cursor-pointer bg-gray-50">
        <div className="flex flex-col items-center justify-center gap-2">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <span className="text-gray-600 text-sm">
            Click to upload your CV (PDF only)
          </span>
        </div>
      </div>
    </div>
  )}
</div>

    </div>

    <div className="space-y-6">
      {/* Domain strength */}
      <div className="flex flex-col">
        <label className="font-semibold text-gray-700 mb-2 text-sm md:text-base">Domain strength *</label>
        <select
          className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          value={postData.domain_strength}
          onChange={(e) => handleInputChange("domain_strength", e.target.value)}
        >
          <option value="">Select Domain Strength</option>
          {DomainStrengthType.map((item) => (
            <option key={item.label} value={item.label}>{item.label}</option>
          ))}
        </select>
      </div>

      {/* Work experience */}
      <div className="flex flex-col">
        <label className="font-semibold text-gray-700 mb-2 text-sm md:text-base">Work experience *</label>
        <select
          className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          value={postData.work_experience}
          onChange={(e) => handleInputChange("work_experience", e.target.value)}
        >
          <option value="">Select Work Experience</option>
          {ExperienceType.map((item) => (
            <option key={item.label} value={item.label}>{item.label}</option>
          ))}
        </select>
      </div>

      {/* Preferred cities */}
      <div className="flex flex-col">
        <label className="font-semibold text-gray-700 mb-2 text-sm md:text-base">Preferred cities (Max 5) *</label>
        <Select
          isMulti
          options={cityOptions}
          value={cityOptions.filter(opt => postData.preferred_cities.includes(opt.value))}
          onChange={handleCityChange}
          className="react-select-container"
          placeholder="Select preferred cities"
          classNamePrefix="react-select"
        />
        <div className="flex flex-wrap gap-2 mt-3">
          {postData.preferred_cities.map((city, idx) => (
            <span key={idx} className="bg-green-100 text-green-800 px-3 py-1.5 rounded-full text-sm font-medium">
              {city}
            </span>
          ))}
        </div>
      </div>

      {/* Salary */}
      <div className="flex flex-col">
        <label className="font-semibold text-gray-700 mb-2 text-sm md:text-base">Expected salary *</label>
        <select
          className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          value={postData.expected_salary}
          onChange={(e) => handleInputChange("expected_salary", e.target.value)}
        >
          <option value="">Select Salary</option>
          {SalaryType.map((item) => (
            <option key={item.label} value={item.label}>{item.label}</option>
          ))}
        </select>
      </div>

      {/* Languages */}
      <div className="flex flex-col">
        <label className="font-semibold text-gray-700 mb-2 text-sm md:text-base">Languages known</label>
        <input
          type="text"
          autoComplete="off"
          className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          value={postData.languages}
          onChange={(e) => handleInputChange("languages", e.target.value)}
        />
      </div>
    </div>

    <div className="col-span-2 flex flex-col sm:flex-row gap-4 mt-8">
      <button 
        type="submit" 
        ref={submitBtnRef}
        className="bg-[#075cab] text-white px-6 py-3 rounded-lg font-semibold transition-colors flex-1"
      >
        Update Profile
      </button>
      <button 
        type="button" 
        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold transition-colors flex-1 border border-gray-300"
        onClick={() => {
          const confirmBack = window.confirm("Are you sure you want to go back?");
          if (confirmBack) {
            router.back();
          }
        }}
      >
        Cancel
      </button>
    </div>
  </form>
  <CustomToastContainer />
</div>
  );
};

export default MyJobProfileEdit;
