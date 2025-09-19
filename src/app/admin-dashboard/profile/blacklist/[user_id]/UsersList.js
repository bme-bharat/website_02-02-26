'use client'

import React, { useState, useEffect, useContext } from 'react';
import { RiDeleteBin5Line } from "react-icons/ri";
import { CiSearch } from 'react-icons/ci'; // Make sure you have this icon library or adjust accordingly
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { toast } from 'react-toastify';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { formatDate } from '@/app/utils/formatDate';
import Loader from '@/app/components/Loader';


const AdminUserList = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const [imageUrls, setImageUrls] = useState({})
  const { user } = useContext(AuthContext);



  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const userId = user?.user_id

  const fetchBlackList = async (user_id) => {
    let allPosts = []
    setLoading(true)
    try {
      const response = await apiClient.post('/getBlockedUsers',
        {
          command: 'getBlockedUsers',
          user_id: user_id
        });
      if (response.data.status === 'success') {
        const users = response.data.data;

        const sort_user = users
          ?.sort((a, b) => b.blocked_on - a.blocked_on);

        allPosts = sort_user;
        setPosts(allPosts || [])

        const urlsObject = {};
        await Promise.all(
          allPosts.map(async (post) => {
            if (post.blocked_user_filekey) {
              try {
                const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                  command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                  key: post.blocked_user_filekey,
                });
                const img_url = res.data;
                if (img_url) {
                  urlsObject[post.blocked_user_id] = img_url;
                  imageUrls[post.blocked_user_id] = img_url;
                }
                setImageUrls(urlsObject)
              } catch (error) {
                console.error('Error getting signed URL for post:', error);
              }
            }
          })
        );

      } else {
        console.error('API Error:', response.data.status_message);
      }

    } catch (error) {
      console.error('Error fetching posts:', error);
      return {
        allPosts: [],
        imageUrls: {}
      }
    } finally {
      setLoading(false)
    }
  };

  useEffect(() => {
    fetchBlackList(userId)
  }, [])

  const handleSearch = () => {
    return posts.filter((candidate) => {
      return (
        `${candidate.blocked_user_name}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        `${candidate.block_reason}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        `${candidate.blocked_user_category}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        formatDate(candidate.blocked_on)
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      );
    });
  };

  const navigateToDetails = (user_id, user_type) => {
    if (user_type) {
      const path = user_type === 'company'
        ? `/admin-dashboard/company/${user_id}`
        : `/admin-dashboard/users/${user_id}`;

      router.push(path);
    }

  };

  const filteredPosts = handleSearch();

  const handleDelete = async (item) => {
    const confirmDelete = window.confirm("Are you sure you want to unblock this account?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/unblockUser', {
          command: "unblockUser",
          blocked_user_id: item.blocked_user_id,
          blocked_by_user_id: item.blocked_by_user_id,
        });

        if (response.data.status === 'success') {
          setPosts((prevPosts) => {
            return prevPosts.filter(post => post.blocked_user_id !== item.blocked_user_id);
          });
          // fetchAllUsersDetails()

          toast.success(response.data.message);
        } else {
          toast.error(response.data.message);
        }
      } catch (error) {
        toast.error("Error while unblocking post");
      }
    }
  };

  const setDefaultImage = (user_type, gender, fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    if (user_type === "company") {
      return "/assets/images/company-defaultImage.jpg";
    } else if (user_type === "users" && gender === "Male") {
      return "/assets/images/male-defaultImage.jpg";
    } else if (user_type === "users" && gender === "Female") {
      return "/assets/images/female-defaultImage.jpg";
    } else {
      return "/assets/images/male-defaultImage.jpg";
    }
  };



  if (loading) {
    return <Loader />;
  }

  return (
    <div className="md:mx-auto px-4 py-4 min-h-screen bg-bme_grey max-w-bme">



      {filteredPosts?.length > 0 ? (
        <>
          <p className="mb-4 text-text_grey">
            {filteredPosts?.length} blocked users found
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
            {filteredPosts?.map((candidate) => (
              <div
                key={candidate.blocked_user_id}
                className="p-4 bg-bme_white bme-card-border rounded-lg shadow-sm hover:shadow-lg cursor-pointer transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
                onClick={() => navigateToDetails(candidate.blocked_user_id, candidate.blocked_user_type)}
              >
                <div className="flex justify-center items-center mx-auto relative">
                  <button
                    className="absolute top-0 right-0"
                    type='button'
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(candidate)
                    }}
                  >
                    {/* <RiDeleteBin5Line style={{ fill: "red-500" }} className='w-7 h-7 text-red-500' /> */}

                  </button>
                  <img
                    src={imageUrls[candidate.blocked_user_id] || setDefaultImage(candidate.blocked_user_type, candidate.blocked_user_gender, candidate.blocked_user_filekey)}
                    onContextMenu={(e) => e.preventDefault()}
                    alt="Blocked account"
                    className="w-32 h-32 shadow-md mb-4 rounded-full object-contain"
                  />
                </div>
                <div className="flex flex-col">
                  <div className="flex flex-col justify-start mb-2">
                    <span className="font-bold text-h1 text-[18px]">{candidate.blocked_user_name}</span>
                    <span className="text-sm text-text_grey -mt-1">{candidate?.blocked_user_category}</span>
                  </div>
                  <div className="flex justify-start mb-2">
                    <span className="w-24">Blocked on</span>
                    <span className="mr-1">:</span>
                    <span> {formatDate(candidate.blocked_on)} </span>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      className="custom-btn mt-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateToDetails(candidate.blocked_user_id, candidate.blocked_user_type);
                      }}
                    >
                      View More
                    </button>
                    <button
                      className="custom-btn mt-2"
                      type='button'
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(candidate)
                      }}
                    >
                      {/* <RiDeleteBin5Line style={{ fill: "red-500" }} className='w-7 h-7 text-red-500' /> */}
                      Unblock
                    </button>

                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="text-text_grey text-h1 text-center mt-32">No blocked accounts found</p>
      )}

      <CustomToastContainer />
    </div>
  );
};

export default AdminUserList;
