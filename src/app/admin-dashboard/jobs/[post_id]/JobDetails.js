'use client'

import React, { useState, useContext, useEffect, useLayoutEffect } from "react";
import { GrPowerReset } from "react-icons/gr";
import { AuthContext } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import Loader from "@/app/components/Loader";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { FaShareAlt } from "react-icons/fa";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import apiClient from "@/app/utils/apiClient";
import { formatDate } from "@/app/utils/formatDate";
import UserProfileImage from "@/app/components/UI/UserProfileImage";


const JobDetails = ({ job, AllCompanyjobs, imageUrl }) => {
  const { user } = useContext(AuthContext);
  const router = useRouter()

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const user_id = user?.user_id || user?.company_id
  const user_type = user?.user_type || user?.user_type
  const [loading, setLoading] = useState(false)

  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
  const [appliedJobs, setAppliedJobs] = useState([]);



  if (loading) {
    return <Loader />
  }


  // preview zoom in out starts here ✅

  const getUserAppliedJob = (post_id) => {
    if (AllCompanyjobs && AllCompanyjobs?.length > 0) {
      const job = AllCompanyjobs.find((job) => job?.post_id === post_id);
      setAppliedJobs((prevJobs) => [...prevJobs, job?.post_id]);
    }
  };

  const fetchAppliedJobs = async () => {
    try {
      const response = await apiClient.post(
        '/getUsersAppliedJobs',
        {
          command: 'getUsersAppliedJobs',
          user_id: user_id,
        }
      );
      if (response.data.status === 'success' && response.data.response?.length > 0) {
        const applied_jobs = response.data.response;
        if (applied_jobs?.length > 0) {
          applied_jobs?.map((appliedJob) => {
            getUserAppliedJob(appliedJob.post_id);
          });
        }
      }
    } catch (error) {
      console.error('Error fetching applied jobs', error);
    }
  };

  useEffect(() => {
    if (user_id) {
      fetchAppliedJobs();
    }
  }, [user_id]);

  const openModal = (imageUrl, fileKey) => {
    if (!imageUrl || !fileKey) {
      return
    }
    setModalImage(imageUrl);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
    setZoomLevel(1);
    setImagePosition({ top: 0, left: 0 });
    setIsDragging(false);
  };
  useLayoutEffect(() => {
    if (isModalOpen) {
      // Save the current scroll position
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Restore the scroll position
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
  }, [isModalOpen]);
  const resetbtn = () => {
    setZoomLevel(1);
    setImagePosition({ top: 0, left: 0 });
    setIsDragging(false)
  }

  const handleZoom = (increment) => {
    setZoomLevel(prevZoom => Math.min(Math.max(prevZoom + increment, 1), 3));
  };

  const handleMouseDown = (e) => {
    if (zoomLevel > 1) {   // enable drag only on zoom
      setIsDragging(true);
      setStartCoords({ x: e.clientX, y: e.clientY });
    }
  };


  const handleMouseMove = (e) => {
  if (zoomLevel > 1 && isDragging) {   // drag only when zoomed in
    const deltaX = e.clientX - startCoords.x;
    const deltaY = e.clientY - startCoords.y;

    setImagePosition(prevPosition => ({
      top: prevPosition.top + deltaY,
      left: prevPosition.left + deltaX,
    }));

    setStartCoords({ x: e.clientX, y: e.clientY });
  }
};


  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const applyForJob = async (job) => {
    if (!user) {
      toast.error("Please log in to apply for the job.");
      return;
    }
    let res
    try {
      res = await apiClient.post("/applyJobs", {
        command: "applyJobs",
        company_id: job.company_id,
        user_id: user.user_id,
        post_id: job.post_id,
      });
      if (res.data.status === "success") {
        setAppliedJobs((prev) => [...prev, job.post_id]);
        toast.success("Job application successful!");
      }
      if (res.data.errorMessage === "Job profile doesn't exist. Create one before applying for a job.") {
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
      } else {
        toast.error(res.data.errorMessage);
      }
    } catch (error) {
      if (res.data.errorMessage === "Job profile doesn't exist. Create one before applying for a job.") {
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
      } else {
        toast.error(res.data.errorMessage);
      }
    }
  };

  const handleRevoke = async (job) => {

    const userConfirmed = window.confirm("Are you sure you want to revoke this job? ")
    if (!userConfirmed) return
    try {
      const response = await apiClient.post(
        '/revokeJobs',
        {
          command: 'revokeJobs',
          company_id: job.company_id,
          user_id: user.user_id,
          post_id: job.post_id,
        }
      );
      if (response.data.status === 'success') {
        setAppliedJobs((prevJobs) =>
          prevJobs.filter((post_id) => post_id !== job.post_id)
        );
        toast.success('Job Revoked. The application has been successfully revoked!');
      } else {
        toast.error(`Failed to revoke job: ${response.data.status_message}`);
      }
    } catch (error) {
      toast.error(`Error revoking job: ${error.message}`);
    }
  };

  const navigateToJobs = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/jobs`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/jobs`)
      } else {
        return router.push(`/admin-dashboard/jobs`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/company-defaultImage.jpg";
  };

  const slugify = (text = "") =>
  text.toLowerCase().replace(/\s+/g, "-");

  const navigateToCompanyDetails = (job) => {
    if (!job) return;

  sessionStorage.setItem(
    "admin_selected_company",
    JSON.stringify({
      company_id: job.company_id,
      company_name: job.company_name,
    })
  );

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
    return window.location.href = 'https://bmebharat.com/login';
  };
  const navigateToJobDetails = (post_id) => {

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/jobs/${post_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/jobs/${post_id}`)
      } else {
        return router.push(`/admin-dashboard/jobs/${post_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const handleNavigateToHome = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/`)
      } else {
        return router.push(`/admin-dashboard/`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  if (loading) {
    return <Loader />;
  }

  const SharePost = ({ item }) => {
    const postUrl = `${window.location.origin}/jobs/post/${item?.post_id}/${job.job_title}`; // Declare postUrl outside of JSX

    return (
      <div className="flex  space-x-2 items-center justify-center">
        <FaShareAlt
          onClick={() => {
            navigator.clipboard.writeText(postUrl).then(() => {
              toast.info("Link copied to clipboard!"); // Toast notification
            }).catch((error) => {
              console.error("Failed to copy link: ", error);
            });
          }}
          className="text-text_grey cursor-pointer"
        />  
           <LinkedinShareButton url={postUrl} title={item?.title}>
          <LinkedinIcon size={22} round />
        </LinkedinShareButton>
          <FacebookShareButton url={postUrl} quote={item?.title}>
          <FacebookIcon size={22} round />
        </FacebookShareButton>
        <WhatsappShareButton url={postUrl} title={item?.title}>
          <WhatsappIcon size={22} round />
        </WhatsappShareButton>
      
        <TwitterShareButton url={postUrl} title={item?.title}>
          <TwitterIcon size={22} round />
        </TwitterShareButton>
   
      </div>
    );
  };



  return (
    <div className="flex flex-col md:flex-row max-w-bme w-full mx-auto">

      {/* Main content */}
      <div className="mt-6 flex items-center justify-center flex-col sm:flex-1 ">
        <div className="text-center md:hidden">
          {!user_id && (
            <>
              <img
                src={'/assets/images/logo-removebg-preview.png'}
                alt="Logo"
                onClick={(e) => {
                  e.stopPropagation()
                  handleNavigateToHome()
                }}
                onContextMenu={(e) => e.preventDefault()}
                className="mx-auto mb-2 h-[100px] w-auto"
              />

              <h2 className="text-xl font-semibold mt-4">New to BME Bharat?</h2>
              <p className="mb-4">Sign up to participate in the discussion.</p>
              <hr className='mt-4'></hr>
            </>
          )}

        </div>
        {!job ? (
          <div className="flex flex-col max-w-4xl w-full items-center justify-center mt-10 gap-2 mx-auto">
            <p className='m-0 text-text_grey'>This job post has been removed by the company.</p>
            <button onClick={() => router.push('/user-dashboard/jobs')} className='custom-btn'>All Jobs</button>
          </div>
        ) : (
          <div className="max-w-4xl w-full bg-bme_white rounded-lg shadow-md p-8">
            <div className="flex items-center justify-center">
              {/* <img
                src={imageUrl || setDefaultImage(job?.fileKey)}
                alt="Job"
                onContextMenu={(e) => e.preventDefault()}
                className="w-full h-48 object-contain rounded-lg mb-6"
                onError={(e) => e.target.src = '/assets/images/company-defaultImage.jpg'}
                onClick={() => { openModal() }}
              /> */}
              <div className="flex justify-center items-center" onClick={() => { openModal(imageUrl, job.fileKey) }} >
                <UserProfileImage fileKey={job.fileKey} imageUrl={imageUrl} name={job.company_name} size={150} fontSize={70} className="rounded-none" />
              </div>
            </div>
            <h1 className="text-[16px] font-bold text-text_grey mb-6">
              {job.job_title || "No Title"}
            </h1>

            <div className="space-y-4">
              <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={(e) => {
                e.stopPropagation()
                navigateToCompanyDetails(job)
              }}>
                <span className="font-bold text-h1">{job.company_name || "N/A"}</span>
                <span className="text-sm text-text_grey -mt-1">{job?.category}</span>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Industry type</span>
                <span className="mr-1">:</span>
                <span> {job.industry_type || "Not Specified"}</span>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0"> Required qualification </span>
                <span className="mr-1">:</span>
                <span> {job.required_qualifications || "Not Specified"}</span>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Required expertise</span>
                <span className="mr-1">:</span>
                <span> {job.required_expertise || "Not Specified"}</span>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Required experience</span>
                <span className="mr-1">:</span>
                <span> {job.experience_required || "Not Specified"}</span>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0"> Required specializations</span>
                <span className="mr-1">:</span>
                <span> {job.speicializations_required || "Not Specified"}</span>
              </div>

              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Work location</span>
                <span className="mr-1">:</span>
                <span> {job.working_location || "Not Specified"}</span>
              </div>

              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Salary package</span>
                <span className="mr-1">:</span>
                <span> {job.Package || "Not Specified"}</span>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Job description</span>
                <span className="mr-1">:</span>
                <p style={{ whiteSpace: "pre-wrap" }}> {job.job_description || "Not Specified"}</p>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Required Languages</span>
                <span className="mr-1">:</span>
                <span> {job.preferred_languages || "Not Specified"}</span>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Posted on</span>
                <span className="mr-1">:</span>
                <span> {formatDate(job.job_post_created_on) || "Not Specified"}</span>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  router.back()
                }}
                className={`custom-btn`}
              >
                Back
              </button>
              {(!user || user?.user_type === "users") && (
                appliedJobs?.includes(job.post_id) ? (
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
                )
              )}


            </div>

            <div className="flex  space-y-3 sm:space-y-0 sm:space-x-4 items-center justify-center  mt-3">
              <SharePost item={job} />
            </div>
          </div>
        )}
      </div>

      {/* Left Sidebar: Latest jobs */}
      <div className="w-full md:w-2/6 bg-bme_grey p-6 space-y-6 md:h-screen md:overflow-y-auto scrollbar-hide md:sticky md:top-0 md:block flex-shrink-0 mt-6 md:mt-0">
        <div className="text-center hidden md:block">
          {!user_id && (
            <>
              <img
                src={'/assets/images/logo-removebg-preview.png'}
                alt="Logo"
                onClick={(e) => {
                  e.stopPropagation()
                  handleNavigateToHome()
                }}
                onContextMenu={(e) => e.preventDefault()}
                className="mx-auto mb-2 h-[100px] w-auto"
              />

              <h2 className="text-xl font-semibold mt-4">New to BME Bharat?</h2>
              <p className="mb-4">Sign up to participate in the discussion.</p>
              <button className="w-fit py-2 px-4 bg-bme_blue text-white rounded-lg" onClick={() => router.push('/login')}>Sign-in</button>
              <button className="w-fit ml-2 py-2 px-4 border border-bme_blue bg-bme_blue text-white rounded-lg" onClick={() => router.push('/profile-type')}>Sign Up</button>
              <hr className='mt-4'></hr>
            </>
          )}
        </div>

        <div className="md:h-screen overflow-y-auto sticky top-0 scrollbar-hide">
          <h2 className="text-h1 font-semibold mb-2">Latest jobs 🔥</h2>
          <div className="space-y-4 cursor-pointer">
            {AllCompanyjobs.map((item) => (

              <div key={item?.post_id} onClick={() => { navigateToJobDetails(item?.post_id) }} className="bg-bme_white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div className="font-semibold text-base text-text_grey">{item?.job_title} | {item?.company_name} </div>
                <div className="text-sm text-text_grey mt-2">
                  {item?.job_description?.slice(0, 85)} {item?.job_description?.length > 85 && ".."}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div className="relative">
            <img
              src={modalImage}
              alt="Enlarged view"
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              style={{
                transform: `scale(${zoomLevel})`,
                transition: 'transform 0.3s',
                width: '90vw',
                height: '90vh',
                objectFit: 'contain',
                position: 'relative',
                top: imagePosition.top,
                left: imagePosition.left,
              }}
              className="cursor-pointer"
              onError={(e) => e.target.src = '/assets/images/company-defaultImage.jpg'}
              onMouseDown={handleMouseDown}
            />
            <button
              className="absolute top-4 right-4 text-[35px] text-white text-2xl"
              onClick={closeModal}
            >
              &times;
            </button>
            <div className="md:absolute md:bottom-4 hidden md:left-1/2 md:transform md:-translate-x-1/2 md:flex md:space-x-4">
              <button
                onClick={() => handleZoom(0.2)}
                className="bg-bme_white  px-2 py-1 rounded shadow"
              >
                Zoom In +
              </button>
              <button
                onClick={() => handleZoom(-0.2)}
                className="bg-bme_white  px-2 py-1 rounded shadow"
              >
                Zoom Out -
              </button>
              <button
                onClick={() => resetbtn()}
                className="bg-bme_white  px-2 py-1 rounded shadow"
              >
                <GrPowerReset />
              </button>
            </div>
          </div>
        </div>
      )}

      <CustomToastContainer />
    </div>
  );
};

export default JobDetails;
