
'use client'

import React, { useState, useContext } from 'react';
import { useEffect } from 'react';
import { HireType, SalaryType, ExperienceType, Speiciaalization, industryType, allCities, domainAndSkills } from '@/app/constants/Data';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import LoaderButton from '@/app/components/LoaderButton';
import CustomDropdown from '@/app/components/CustomDropdown';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Select from "react-select";

const CompanyJobPostScreen = () => {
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
    const userid = user.company_id;
    const [loading, setLoading] = useState(false)

    const [jobFormData, setJobFormData] = useState({
        job_title: "",
         company_contact_number: "",
        preferred_languages: "",
        job_description: "",
        experience_required: "",
        speicializations_required: "",
        Package: "",
        industry_type: "",
        required_qualifications: "",
        required_expertise: [],
        working_location: [],

    });

    const handleInputChange = (key, value) => {
        setJobFormData((prevState) => ({
            ...prevState,
            [key]: value,
        }));
    };

    const industry_type = Object.keys(domainAndSkills);
    const required_expertise = jobFormData.industry_type ? domainAndSkills[jobFormData.industry_type] : [];

    const skillOption = required_expertise.map(skill => ({ label: skill, value: skill }));
    const handleSkillChange = (selectedOptions) => {
        if (selectedOptions.length > 3) {
            toast.error("You can select up to 3 skills only.");
            return;
        }
        setJobFormData((prevState) => ({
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
        setJobFormData((prevState) => ({
            ...prevState,
            working_location: selectedOptions.map(opt => opt.value),
        }));
    };

const formatPhoneNumber = (number) => {
  const digitsOnly = number.replace(/[^\d]/g, '');
  
  if (digitsOnly.startsWith('91') && digitsOnly.length === 12) {
    return `+${digitsOnly}`;
  } else if (digitsOnly.length === 10) {
    return `+91${digitsOnly}`;
  }
  return number; // Return as is if invalid
};
    const isFormValid = () => {
        const { company_contact_number,job_title, job_description, experience_required, speicializations_required, Package, industry_type, required_qualifications, working_location, required_expertise } = jobFormData;
  if (company_contact_number.trim() === "") {
            return "Contact is required";
        }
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
            return "Specializations are required";
        }
        if (Package.trim() === "") {
            return "Package is required";
        }
        if (industry_type.trim() === "") {
            return "Industry type is required";
        }
        if (required_expertise?.length === 0) {
            return "Expertise is required";
        }
        if (working_location?.length === 0) {
            return "Work location is required";
        }
        if (required_qualifications.trim() === "") {
            return "Qualification is required";
        }

        return true;
    };

    const JobPostHandle = async () => {
        setLoading(true)
        const validationResult = isFormValid();
        if (validationResult !== true) {
            toast.error(validationResult);
            return setLoading(false);
        }

        const payload = {
               command: "createAJobPostByAdmin",
              company_contact_number: formatPhoneNumber(jobFormData.company_contact_number.trim()),
            job_title: jobFormData.job_title.trim(),
            preferred_languages: jobFormData.preferred_languages.trim(),
            job_description: jobFormData.job_description.trim(),
            experience_required: jobFormData.experience_required.trim(),
            speicializations_required: jobFormData.speicializations_required.trim(),
            Package: jobFormData.Package,
            industry_type: jobFormData.industry_type,
            required_qualifications: jobFormData.required_qualifications.trim(),
            required_expertise: jobFormData.required_expertise.join(', ').trim(),
            working_location: jobFormData.working_location.join(', ').trim(),
        };

        try {
            const res = await apiClient.post('/createAJobPost', payload);

            if (res.data.status === "success") {


                toast.success(res.data.status_message);
                setTimeout(() => {
                    router.push('/admin-dashboard/jobs');
                }, 500);
            } else {
                toast.error("Failed to create job post.");
                toast.info(res.data.errorMessage);
            }
        } catch (error) {
            toast.error("Network error: " + error);
        } finally {
            setLoading(false)
        }
    };

    const handleCancel = () => {
        let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ")
        if (confirm) {
            router.back()
        }
    }

    return (
        <div className="flex flex-col items-center min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-bme_grey">
            <h1 className="custom-h1 mb-6 text-center">Post a job</h1>

            <div className="bg-bme_white shadow-md rounded-lg w-full max-w-md sm:max-w-5xl p-6">
                <div className='flex flex-col md:flex-row gap-6'>

                    {/* left */}
                    <div className='w-full md:w-1/2'>
                                                <label htmlFor="job_title" className="block mb-2 font-medium text-text_grey">Contact number *</label>
                             <div className="mb-4">
                            <input
                                id="company_contact_number"
                                type="text"
                                           autoComplete="off"
                                value={jobFormData.company_contact_number}
                                onChange={(e) => handleInputChange('company_contact_number', e.target.value)}
                                className="border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="job_title" className="block mb-2 font-medium text-text_grey">Job title *</label>
                            <input
                                id="job_title"
                                type="text"
                                value={jobFormData.job_title}
                                onChange={(e) => handleInputChange('job_title', e.target.value)}
                                className="border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
                                required
                                           autoComplete="off"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block mb-2 font-medium text-text_grey"> Required qualification *</label>
                            <input
                                id="lang"
                                           autoComplete="off"
                                type="text"
                                value={jobFormData.required_qualifications}
                                onChange={(e) => handleInputChange('required_qualifications', e.target.value)}
                                className="border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"

                            />
                        </div>

                        {/* Experience Dropdown */}
                        <div className="mb-4 ">
                            <label className="block mb-2 font-medium text-text_grey">Required experience  *</label>

                            <select
                                name="workExperience"
                                value={jobFormData.experience_required}
                                onChange={(e) => handleInputChange("experience_required", e.target.value)}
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
                                value={cityOptions.filter(opt => jobFormData.working_location.includes(opt.value))}
                                onChange={handleCityChange}
                                placeholder="Select working locations"
                                className="my-react-select-container"
                                classNamePrefix="my-react-select"
                            />
                            {jobFormData.working_location.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {jobFormData.working_location.map((city, idx) => (
                                        <span key={idx} className="bg-blue-100 dark:bg-black text-blue-800 dark:text-white px-3 py-1 rounded-full text-sm">
                                            {city}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Job description */}
                        <div className="my-4">
                            <label htmlFor="job_description" className="block mb-2 font-medium text-text_grey">Job description *</label>
                            <textarea
                                id="job_description"
                                value={jobFormData.job_description}
                                onChange={(e) => handleInputChange('job_description', e.target.value)}
                                rows={4}
                                className="border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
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
                                value={jobFormData.industry_type}
                                onChange={(e) => {
                                    handleInputChange("industry_type", e.target.value)
                                    handleInputChange("required_expertise", [])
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
                                value={skillOption.filter(opt => jobFormData.required_expertise.includes(opt.value))}
                                onChange={handleSkillChange}
                                placeholder="Select expertise fields"
                                className="my-react-select-container"
                                classNamePrefix="my-react-select"
                                isDisabled={jobFormData.industry_type === ""}
                            />
                            {jobFormData.required_expertise.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {jobFormData.required_expertise.map((skill, idx) => (
                                        <span key={idx} className="bg-blue-100 dark:bg-black text-blue-800 dark:text-white px-3 py-1 rounded-full text-sm">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>



                        {/* Specialization Dropdown */}
                        <div className="mb-4 sm:mb-6">
                            <label className="block mb-2 font-medium text-text_grey">Required specializations  *</label>
                            <input
                                id="lang"
                                type="text"
                                           autoComplete="off"
                                value={jobFormData.speicializations_required}
                                onChange={(e) => handleInputChange('speicializations_required', e.target.value)}
                                className="border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"

                            />
                        </div>


                        {/* Salary Type Dropdown */}
                        <div className="mb-4">
                            <label className="block mb-2 font-medium text-text_grey">Salary package *</label>
                            <select
                                name="Package"
                                value={jobFormData.Package}
                                onChange={(e) => handleInputChange("Package", e.target.value)}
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
                                value={jobFormData.preferred_languages}
                                onChange={(e) => handleInputChange('preferred_languages', e.target.value)}
                                className="border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"

                            />
                        </div>

                    </div>

                </div>

                {/* Post Button */}
                <div className="flex gap-2 mt-3">
                    <button className="custom-btn" onClick={JobPostHandle} disabled={loading}>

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

export default CompanyJobPostScreen;
