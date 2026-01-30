'use client'
import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { FaEdit, FaPen, FaTrash } from "react-icons/fa";
import { AuthContext } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import Loader from "@/app/components/Loader";


const CompanyMyPostedJobs = () => {
  const [posts, setPosts] = useState([]);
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
  const userId = user?.company_id;
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);

  const [loading, setLoading] = useState(false)

  const fetchCompanyJobPosts = async (userId) => {
    setLoading(true)
    let AllJobs = []
    try {
      const response = await apiClient.post(
        "/getCompanyAllJobPosts",
        {
          command: "getCompanyAllJobPosts",
          company_id: userId,
        }
      );
      if (response.data.status === "success") {
        AllJobs = response.data.response || []
        setPosts(AllJobs)
      } else {
        console.error(response.data.errorMessage);
      }

    } catch (error) {
      console.error("Error fetching job posts");
    } finally {
      setLoading(false)
    }
  };

  useEffect(() => {
    fetchCompanyJobPosts(userId)
  }, [])

  const handleEditPress = (post) => {
    router.push(`/company-dashboard/jobs/edit/?post=${encodeURIComponent(JSON.stringify(post))}`);
 
  };

  const navigateTojobpost = () => {
    router.push('/company-dashboard/jobs/post')
  }

  const handleDelete = (post) => {
    setPostToDelete(post.post_id);
    setShowDeleteConfirmation(true);
  };

  const confirmDelete = async () => {
    setShowDeleteConfirmation(false);

    try {
      const response = await apiClient.post(
        "/deleteJobPost",
        {
          command: "deleteJobPost",
          company_id: userId,
          post_id: postToDelete,
        }
      );
      if (response.data.status === "success") {
        setPosts((prevPosts) => prevPosts.filter((p) => p.post_id !== postToDelete));
        toast.success("Job Post Deleted Successfully");
      } else {
        toast.error(response.data.errorMessage);
        prompt(response.data.errorMessage)
      }
    } catch (error) {
      toast.error("Error deleting job post");
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setPostToDelete(null);
  };

  if (posts?.length === 0) {
    return <div className="p-6 px-4 w-full mx-auto min-h-screen py-6 bg-bme_white">

      {loading && (<Loader />)}
      <div className="flex min-h-screen flex-col items-center justify-center bg-bme_white">
      <p className="text-center text-h1 mb-2">No job has been posted yet.</p>
      <button
        onClick={navigateTojobpost}
        className="custom-btn bg-bme_white"
      >
        Post a job
      </button>
      </div>
    </div>
  }

  return (
    <div className="p-6 py-10 max-w-bme mx-auto min-h-screen bg-bme_grey">
      {/* Job Post Cards */}

      {loading && (<Loader />)}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mx-auto">
        {posts.map((post) => (
          <div key={post.post_id} className="bg-bme_white relative p-3 md:p-6 rounded-lg shadow-md flex flex-col md:flex-row items-center transition-transform duration-500 ease-in-out transform hover:scale-[1.015]">
            <div className="flex-1">
              <h4 className="text-[16px] font-bold mb-3">{post.job_title || "No Title"}</h4>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-36 shrink-0">Experience</span>
                <span className="mr-1">:</span>
            <span> {post.experience_required || "Not Specified"}</span>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-36 shrink-0">Industry type</span>
                <span className="mr-1">:</span>
            <span> {post.industry_type || "Not Specified"}</span>
              </div>
              <div className="flex justify-start mb-2">
                <span className="font-bold w-36 shrink-0">Description</span>
                <span className="mr-1">:</span>
            <span> {post.job_description || "Not Specified"}</span>
              </div>

              <div className="mt-4 flex gap-4">
                <button
                  onClick={() => router.push(`/company-dashboard/jobs/my-jobs-applied/${post.post_id}`)}
                  className="custom-btn"
                >
                  All applications
                </button>

              </div>
            </div>
            <div className="absolute top-1 md:top-5 right-2 md:right-5 flex justify-start md:align-top  space-x-5 mt-3 md:mt-0">
              <button onClick={() => handleEditPress(post)} className="btn-custom mb-5 md:mb-0">
                <FaEdit className="" size={20} />
              </button>
              <button onClick={() => handleDelete(post)} className="btn-custom mb-5 md:mb-0">
                <FaTrash size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showDeleteConfirmation && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-bme_white p-6 rounded-lg">
            <p>Are you sure you want to delete this job post?<br></br> Deleting it will remove all job applications,this action cannot be undone</p>
            <div className="flex space-x-4 mt-4">
              <button onClick={confirmDelete} className="custom-btn">
                Yes
              </button>
              <button onClick={cancelDelete} className="custom-btn">
                No
              </button>
            </div>
          </div>
        </div>
      )}
      <CustomToastContainer />
    </div>
  );
};

export default CompanyMyPostedJobs;