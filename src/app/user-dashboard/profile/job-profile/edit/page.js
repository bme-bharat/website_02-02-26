'use client'

import React, { useState, useEffect, useContext } from "react";
import { toast } from "react-toastify";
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

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5 MB.");
        return;
      }
      setFileRemoved(false)
      setPdfFile(file);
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
    }
  };




  const handleRemoveResume = async () => {
    setPdfFile("");
    setFileRemoved(true)

    setBrochureKey("")
  };

  return (
    <div className="max-w-bme w-full mt-0 p-4 mx-auto">
      <h1 className="custom-h1 my-8 text-center">Edit your job profile</h1>

      <form className="grid grid-cols-1 md:grid-cols-2 gap-8 md:w-[80%] mx-auto" onSubmit={handlePostSubmission}>
        <div>
          {/* Industry type */}
          <label className="font-medium block mb-1">Industry type *</label>
          <select
            className="border p-2 rounded w-full bme-input"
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

          {/* Skills */}
          <label className="font-medium block mt-4 mb-1">Expert in (Max 3) *</label>
          <Select
            isMulti
            options={skillOption}
            value={skillOption.filter(opt => postData.expert_in.includes(opt.value))}
            onChange={handleSkillChange}
            className="my-react-select-container"
            classNamePrefix="my-react-select"
            placeholder="Select expertise fields"
            isDisabled={!postData.industry_type}
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {postData.expert_in.map((skill, idx) => (
              <span key={idx} className="bg-blue-100 dark:bg-black text-blue-800 dark:text-white px-3 py-1 rounded-full text-sm">{skill}</span>
            ))}
          </div>

          {/* Education */}
          <label className="font-medium block mt-4 mb-1">Education qualifications *</label>
          <input
            type="text"
              autoComplete="off"
            className="border p-2 rounded w-full bme-input"
            value={postData.education_qualifications}
            onChange={(e) => handleInputChange("education_qualifications", e.target.value)}
          />

          {/* Resume */}
          <label className="font-medium block mt-4 mb-1">Upload CV *</label>
          {brochureKey ? (
            <div className="flex gap-3">
              <button type="button" onClick={() => handleResume(brochureKey)} className="custom-btn">View Resume</button>
              <button type="button" onClick={handleRemoveResume} className="text-red-500">Remove</button>
            </div>
          ) : (
            <input type="file" accept=".pdf"   autoComplete="off" onChange={handleFileChange} className="border p-2 rounded w-full bme-input" />
          )}
        </div>

        <div>
          {/* Domain strength */}
          <label className="font-medium block mb-1">Domain strength *</label>
          <select
            className="border p-2 rounded w-full bme-input"
            value={postData.domain_strength}
            onChange={(e) => handleInputChange("domain_strength", e.target.value)}
          >
            <option value="">Select Domain Strength</option>
            {DomainStrengthType.map((item) => (
              <option key={item.label} value={item.label}>{item.label}</option>
            ))}
          </select>

          {/* Work experience */}
          <label className="font-medium block mt-4 mb-1">Work experience *</label>
          <select
            className="border p-2 rounded w-full bme-input"
            value={postData.work_experience}
            onChange={(e) => handleInputChange("work_experience", e.target.value)}

          >
            <option value="">Select Work Experience</option>
            {ExperienceType.map((item) => (
              <option key={item.label} value={item.label}>{item.label}</option>
            ))}
          </select>

          {/* Preferred cities */}
          <label className="font-medium block mt-4 mb-1">Preferred cities (Max 5) *</label>
          <Select
            isMulti
            options={cityOptions}
            value={cityOptions.filter(opt => postData.preferred_cities.includes(opt.value))}
            onChange={handleCityChange}
            className="my-react-select-container"
             placeholder="Select preferred cities"
            classNamePrefix="my-react-select"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {postData.preferred_cities.map((city, idx) => (
              <span key={idx} className="bg-blue-100 dark:bg-black text-blue-800 dark:text-white px-3 py-1 rounded-full text-sm">{city}</span>
            ))}
          </div>

          {/* Salary */}
          <label className="font-medium block mt-4 mb-1">Expected salary *</label>
          <select
            className="border p-2 rounded w-full bme-input"
            value={postData.expected_salary}
            onChange={(e) => handleInputChange("expected_salary", e.target.value)}

          >
            <option value="">Select Salary</option>
            {SalaryType.map((item) => (
              <option key={item.label} value={item.label}>{item.label}</option>
            ))}
          </select>

          {/* Languages */}
          <label className="font-medium block mt-4 mb-1">Languages known</label>
          <input
            type="text"
              autoComplete="off"
            className="border p-2 rounded w-full bme-input"
            value={postData.languages}
            onChange={(e) => handleInputChange("languages", e.target.value)}
          />
        </div>

        <div className="col-span-2 flex gap-4 mt-6">
          <button type="submit" className="custom-btn">Update</button>
          <button type="button" className="custom-btn" onClick={() => {
            const confirmBack = window.confirm("Are you sure you want to go back?");
            if (confirmBack) {
              router.back();
            }
          }}
          >Cancel</button>
        </div>
      </form>
      <CustomToastContainer />
    </div>
  );
};

export default MyJobProfileEdit;
