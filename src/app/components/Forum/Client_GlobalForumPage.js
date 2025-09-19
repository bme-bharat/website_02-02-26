'use client'

import React, { useState, useEffect, useContext } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { CiSearch } from 'react-icons/ci';
import AdvertisementsComp from '@/app/components/Advertisement/AdvertisementsComp';
import { FaImages } from 'react-icons/fa6';
import { RenderPostItem } from '@/app/components/Forum/RenderPostItems';
import { toast } from 'react-toastify';
import DownloadModal from '@/app/components/Modals/DownloadModal';

const Client_GlobalForumPage = ({ forum, forum_id, post_image_url, author_image_url, thumbnail_image_url }) => {
  const router = useRouter();
  const { user } = useContext(AuthContext);

  const user_id = user?.user_id || user?.company_id;
  const user_type = user?.user_type
  const gender = user?.gender
  const imageUrlsProfile = {}
  imageUrlsProfile[forum_id] = author_image_url

  const imageUrls = {}
  imageUrls[forum_id] = post_image_url

  const [userProfileImage, setUserProfileImage] = useState('')

  const searchParams = useSearchParams();

  // scroll to comment
  let scrollToComment = false
  const comment_id = searchParams.get('comment_id');
  if (comment_id) {
    scrollToComment = true;
  }

  // setting default image 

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

  const fetchUserProfileImage = async () => {
    if (user?.fileKey) {
      try {
        const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
          command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
          key: user.fileKey,
        });
        const img_url = res.data;
        if (img_url) {
          setUserProfileImage(img_url)
        }
      } catch (error) {
        console.error("Error getting signed URL for post:", error);
      }
    }
  }

  useEffect(() => {
    fetchUserProfileImage()
  }, [user?.fileKey])

  //scroll to comment


  const incrementViewCount = async (forumId) => {
    try {
      const res = await apiClient.post('/forumViewCounts', {
        command: 'forumViewCounts',
        forum_id: forumId,
      });
    } catch (error) {
      console.error("Error incrementing view count", error);
    }
  };

const navigateToUserDetails = (user_id, user_type_commentor) => {
  console.log("Clicked User Type:", user_type_commentor);
  
  // Prevent navigation for admin users
  if (user_type_commentor === 'BME_ADMIN') {
    console.log("Admin profile - navigation blocked");
    return;
  }

  // Existing navigation logic for non-admin users
  if (user_type) {
    if (user_type === 'users') {
      const path = user_type_commentor === 'company'
        ? `/user-dashboard/company/${user_id}`
        : `/user-dashboard/users/${user_id}`;
      return router.push(path);
    } else if (user_type === 'company') {
      const path = user_type_commentor === 'company'
        ? `/company-dashboard/company/${user_id}`
        : `/company-dashboard/users/${user_id}`;
      return router.push(path);
    } else {
      // Corrected admin dashboard logic
      const path = user_type_commentor === 'company'
        ? `/admin-dashboard/users/${user_id}`
        : `/admin-dashboard/company/${user_id}`;
      return router.push(path);
    }
  }
  
  return window.location.href = 'https://bmebharat.com/login';
};
  const handleEditForum = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/forums/my-forum-list/${user.user_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/forums/my-forum-list/${user.company_id}`)
      } else {
        return router.push(`/admin-dashboard/forums/my-forum-list/${user.user_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  }

  const handleDelete = async (item) => {
    const forum_id = item.forum_id;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");

    if (confirmDelete) {
      try {
        // Delete post from database
        const response = await apiClient.post('/deleteForumPost', {
          command: "deleteForumPost",
          user_id: user_id,
          forum_id: forum_id,
        });

        // Delete associated files from S3 if they exist
        const deletePromises = [];
        if (item.fileKey) {
          deletePromises.push(apiClient.post("/deleteFileFromS3", {
            command: "deleteFileFromS3",
            key: item.fileKey,
          }));
        }
        if (item.thumbnail_fileKey) {
          deletePromises.push(apiClient.post("/deleteFileFromS3", {
            command: "deleteFileFromS3",
            key: item.thumbnail_fileKey,
          }));
        }

        await Promise.all(deletePromises);

        if (response.data.status === 'success') {
          toast.success("Post deleted successfully");
          window.location.reload();
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
    }
  };

  const navigateToForumPost = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/forums`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/forums`)
      } else {
        return router.push(`/admin-dashboard/forums`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const navigateToForumDetails = (forum_id) => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/forums/${forum_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/forums/${forum_id}`)
      } else {
        return router.push(`/admin-dashboard/forums/${forum_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const navigateToForumNewPost = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/forums/post`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/forums/post`)
      } else {
        return router.push(`/admin-dashboard/forums/post`)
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

  return (
    <>
      <DownloadModal />
      <div className="flex flex-col sm:flex-row sm:justify-center bg-bme_grey mx-auto min-h-screen max-w-bme max-w-bme ">

        {/* Sidebar*/}
        <div className="w-full md:w-2/12 bg-bme_white p-3 pt-3 mt-3 rounded-lg sticky top-32 space-y-6 hidden lg:block border border-gray-300">
          <div className="flex flex-col justify-between gap-2 items-center mb-6">
            {/* Search */}
            <div className="max-w-sm w-full mx-auto sm:mt-0">
              <div className="relative">

                <CiSearch
                  style={{ fill: '#D1D5DB' }}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 text-text_grey" />

                <input
                  type="text"
                    autoComplete="off"
                  className="w-full pl-12 py-3 text-base border border-gray-300 bme-input  rounded-lg bme-input focus:outline-none focus:ring-2 focus:ring-bme_blue shadow-md"
                  placeholder="Search" />
              </div>

            </div>

            {/* Filter Buttons */}
            <div className="w-full mt-1">
              <button
                onClick={() => navigateToForumPost()}
                className={`flex w-full items-center justify-center custom-btn text-center ${forum?.isTrending === "no" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"} `}

              >
                Posts
              </button>
            </div>

            <div className="w-full">
              <button
                onClick={() => navigateToForumPost()}
                className={`flex w-full items-center justify-center custom-btn text-center ${forum?.isTrending === "yes" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"} `}
              >
                Trending posts 🔥
              </button>
            </div>

            <div className="w-full">
              <button
                onClick={() => navigateToForumPost()}
                className={`flex w-full items-center justify-center custom-btn text-center`}
              >
                My posts
              </button>
            </div>

            <hr className="w-full h-[0.5px] bg-gray-300 border-0 rounded my-2" />

            <div className="w-full">
              <button
                onClick={() => navigateToForumNewPost()}
                className="flex w-full items-center justify-center custom-btn text-center "
              >
                Share a post
              </button>

              <div
                onClick={() => navigateToForumNewPost()}
                className="flex flex-col items-end justify-end m-0 space-x-2 md:space-x-4 w-full max-w-md p-0">
                <textarea
                  className="w-full p-3 mt-4 text-base border border-gray-300 rounded-lg bme-input focus:outline-none focus:ring-2 focus:ring-bme_blue "
                  placeholder="Share your thoughts..."
                  rows="2" />
                <div className="flex items-center justify-center space-x-2 mt-3">
                  <button
                    onClick={() => navigateToForumPost()}
                    className="flex items-center   justify-center px-2 py-2 bg-bme_blue text-white rounded-lg  focus:outline-none transition-all"
                  >
                    Import  <FaImages className="font-bold ml-1" style={{ fill: 'white' }} />
                  </button>

                  <button
                    onClick={() => navigateToForumPost()}
                    className="flex items-center justify-center px-3 py-2 bg-bme_blue text-white rounded-3xl focus:outline-none transition-all"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>


        {/* Posts Feed */}
        <div className="w-full sm:w-7/12 p-3 md:p-4 md:pt-0 mt-3 ">
          {/* Logo and welcome for small screen */}
          <div className="text-center md:hidden">
            {!user_id && (
              <>
                <img
                  src={'/assets/images/logo-removebg-preview.png'}
                  alt="Logo"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNavigateToHome();
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  className="mx-auto mb-2 h-[100px] w-auto" />

                <h2 className="text-xl font-semibold mt-4">New to BME Bharat?</h2>
                <p className="mb-4">Sign up to participate in the discussion.</p>
                <button className="w-fit py-2 px-4 bg-bme_blue text-white rounded-lg" onClick={() => router.push('/login')}>Sign-in</button>
                <button className="w-fit ml-2 py-2 px-4 border border-bme_blue bg-bme_blue text-white rounded-lg" onClick={() => router.push('/profile-type')}>Sign Up</button>
              </>
            )}
            <hr className='mt-4'></hr>
          </div>


          <div className="flex flex-col mt-3 sm:mt-0 justify-between items-center mb-6 lg:hidden">
            <div className="max-w-md w-full mx-auto">
              <div className="relative">
                <CiSearch
                  style={{ fill: '#D1D5DB' }}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 text-text_grey" />

                <input
                  type="text"
                    autoComplete="off"
                  className="w-full pl-12 py-3 text-base border border-gray-300 bme-input rounded-lg bme-input  focus:outline-none focus:ring-2 focus:ring-bme_blue shadow-md"
                  placeholder="Search" />
              </div>

            </div>

            <div className="flex justify-center items-center w-full gap-2 mt-4">
              {/* Filter Buttons */}
              <div className="w-full">
                <button
                  onClick={() => navigateToForumPost()}
                  className={`flex w-full items-center justify-center custom-btn text-center ${forum?.isTrending === "no" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"} `}
                >
                  Latest
                </button>
              </div>

              <div className="w-full">
                <button
                  onClick={() => navigateToForumPost()}
                  className={`flex w-full items-center justify-center custom-btn text-center ${forum?.isTrending === "yes" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"} `}
                >
                  Trending🔥
                </button>
              </div>

              <div className="w-full">
                <button
                  onClick={() => navigateToForumPost()}
                  className={`flex w-full items-center justify-center custom-btn text-center bg-bme_white`}
                >
                  My posts
                </button>
              </div>
            </div>
          </div>

          {/* Loading State */}


          {/* Posts List */}
          {forum?.map((item, index) => {
            return (
              <div key={`${item.forum_id}-${index}`}>
                <RenderPostItem
                  item={item}
                  user={user}
                  index={index}
                  userProfileImage={userProfileImage}
                  imageUrls={imageUrls}
                  imageUrlsProfile={imageUrlsProfile}
                  imageUrlsThumbnail={thumbnail_image_url}
                  setDefaultImage={setDefaultImage}
                  handleEditForum={handleEditForum}
                  navigateToUserDetails={navigateToUserDetails}
                  incrementViewCount={incrementViewCount}
                  user_id={user_id}
                  handleDelete={handleDelete}
                  user_type={user_type}

                  scrollToComment={scrollToComment}
                  comment_id={comment_id} />
              </div>
            );
          })}

          {/* Load More Indicator */}
          {forum.length === 0 ? (
            <div className="py-4 text-text_grey flex flex-col justify-center items-center mt-[30%]">

              This post was removed by the author
              <button
                onClick={() => navigateToForumPost()}
                className={`flex w-fit mt-2 items-center justify-center custom-btn text-center ${forum?.isTrending === "no" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"} `}

              >
                Posts
              </button>

            </div>
          ) : null}

        </div>

        {/* Advertisement - Desktop */}
        <div className="w-full md:w-3/12 bg-bme_white p-3 pt-3 mt-3 rounded-lg sticky top-32 space-y-6 hidden lg:block border border-gray-300">

          <div className="text-center">
            {!user_id && (
              <>
                <img
                  src={'/assets/images/logo-removebg-preview.png'}
                  alt="Logo"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNavigateToHome();
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  className="mx-auto mb-2 h-[100px] w-auto" />

                <h2 className="text-xl font-semibold mt-4">New to BME Bharat?</h2>
                <p className="mb-4">Sign up to participate in the discussion.</p>
              </>
            )}
            <hr className='mt-4'></hr>
          </div>


          <div className="flex flex-col justify-between gap-6 items-center mb-6 ">
            <div className="flex flex-col gap-6 text-center  ">
              <AdvertisementsComp id={'00001'} />
              <hr className=" border-gray-300" />
              <AdvertisementsComp id={'00002'} />
            </div>
          </div>
        </div>

        <CustomToastContainer />
      </div>
    </>
  );
};


export default Client_GlobalForumPage;