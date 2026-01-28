
'use client'
import React, { useEffect, useState, useContext, useRef, useCallback } from "react";
import { FaImages } from "react-icons/fa";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import { CiSearch } from 'react-icons/ci';
import AdvertisementsComp from '@/app/components/Advertisement/AdvertisementsComp';
import { RenderPostItem } from '@/app/components/Forum/RenderPostItems';
import NavbarHome from '../components/Navbars/NavbarHome';

const POSTS_PER_PAGE = 20;

const ForumPostPublic = () => {
  const router = useRouter();
  const { user } = useContext(AuthContext);
  const searchParams = useSearchParams();

  // User info
  const user_id = user?.user_id || user?.company_id;
  const user_type = user?.user_type;
  const gender = user?.gender;

  // State management
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [imageUrls, setImageUrls] = useState({});
  const [imageUrlsProfile, setImageUrlsProfile] = useState({});
  const [imageUrlsThumbnail, setImageUrlsThumbnail] = useState({});
  const [userProfileImage, setUserProfileImage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Refs
  const isFetchingRef = useRef(false);
  const postsRef = useRef(posts);
  const lastEvaluatedKeyRef = useRef(lastEvaluatedKey);
  const hasMorePostsRef = useRef(hasMorePosts);
  const isAuthenticated = !!user && !!(user?.user_id || user?.company_id);


  // Update refs when state changes
  useEffect(() => {
    postsRef.current = posts;
    lastEvaluatedKeyRef.current = lastEvaluatedKey;
    hasMorePostsRef.current = hasMorePosts;
  }, [posts, lastEvaluatedKey, hasMorePosts]);

  // >>> MAIN POSTS FETCHING FUNCTION <<<
  const fetchPosts = useCallback(async (initialLoad = false) => {
    if (isLoading || isFetchingRef.current) return;
    if (!initialLoad && !hasMorePostsRef.current) return;

    if (initialLoad) {
      setIsLoading(true);
      setPosts([]);
      setLastEvaluatedKey(null);
      setHasMorePosts(true);
    } else {
      setIsFetching(true);
      isFetchingRef.current = true;
    }

    try {
      const payload = {
        command: "getAllForumPosts",
        limit: POSTS_PER_PAGE,
        lastEvaluatedKey: initialLoad ? null : lastEvaluatedKeyRef.current,
        type: 'All'
      };

      console.log("Fetching posts with payload:", payload);

      const response = await apiClient.post("/getAllForumPosts", payload);
      const { data } = response;

      console.log("API response:", data);

      if (data.status === "success") {
        let newPosts = data.response || [];

        // Sort by posted_on date (newest first)
        newPosts.sort((a, b) => new Date(b.posted_on) - new Date(a.posted_on));
        
        // Update posts
        if (initialLoad) {
          setPosts(newPosts);
        } else {
          const existingPostIds = new Set(postsRef.current.map(post => post.forum_id));
          const filteredNewPosts = newPosts.filter(newPost => !existingPostIds.has(newPost.forum_id));
          setPosts(prev => [...prev, ...filteredNewPosts]);
        }

        setHasMorePosts(newPosts.length === POSTS_PER_PAGE);
        setLastEvaluatedKey(data.lastEvaluatedKey || null);

        // Pre-fetch images for new posts
        await fetchImagesForPosts(newPosts);
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
      toast.error("Failed to load posts");
    } finally {
      setIsLoading(false);
      setIsFetching(false);
      isFetchingRef.current = false;
    }
  }, [isLoading]);

  // >>> FETCH IMAGES FOR POSTS <<<
  const fetchImagesForPosts = async (posts) => {
    const newImageUrls = {};
    const newImageUrlsProfile = {};
    const newImageUrlsThumbnail = {};

    await Promise.all(
      posts.map(async (post) => {
        try {
          // Fetch post image if exists
          if (post.fileKey) {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post.fileKey,
            });
            if (res.data) newImageUrls[post.forum_id] = res.data;
          }

          // Fetch thumbnail if exists
          if (post.thumbnail_fileKey) {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post.thumbnail_fileKey,
            });
            if (res.data) newImageUrlsThumbnail[post.forum_id] = res.data;
          }

          // Fetch profile image if exists
          if (post.author_fileKey) {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post.author_fileKey,
            });
            if (res.data) newImageUrlsProfile[post.forum_id] = res.data;
          }
        } catch (error) {
          console.error("Error fetching images for post:", error);
        }
      })
    );

    setImageUrls(prev => ({ ...prev, ...newImageUrls }));
    setImageUrlsProfile(prev => ({ ...prev, ...newImageUrlsProfile }));
    setImageUrlsThumbnail(prev => ({ ...prev, ...newImageUrlsThumbnail }));
  };

  // >>> FETCH USER PROFILE IMAGE <<<
  const fetchUserProfileImage = async () => {
    if (user?.fileKey) {
      try {
        const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
          command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
          key: user.fileKey,
        });
        if (res.data) setUserProfileImage(res.data);
      } catch (error) {
        console.error("Error fetching user profile image:", error);
      }
    }
  };

  // >>> SET DEFAULT IMAGE <<<
  const setDefaultImage = (type, gender, fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    if (type === "company") {
      return "/assets/images/company-defaultImage.jpg";
    } else if (type === "users" && gender === "Male") {
      return "/assets/images/male-defaultImage.jpg";
    } else if (type === "users" && gender === "Female") {
      return "/assets/images/female-defaultImage.jpg";
    }
    return "/assets/images/company-defaultImage.jpg";
  };

  // >>> INITIAL LOAD <<<
  useEffect(() => {
    const firstFetchPosts = async () => {
      await fetchPosts(true);
      await fetchUserProfileImage();
    };

    firstFetchPosts();
  }, []);

  // >>> SCROLL HANDLER FOR INFINITE SCROLL <<<
  useEffect(() => {
    let timeoutId = null;
    
    const handleScroll = () => {
      if (timeoutId) clearTimeout(timeoutId);
      
      timeoutId = setTimeout(() => {
        const scrollTop = document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = document.documentElement.clientHeight;
        
        if (scrollTop + clientHeight >= scrollHeight - 500) {
          if (hasMorePostsRef.current && !isFetchingRef.current && !isLoading) {
            fetchPosts(false);
          }
        }
      }, 150);
    };

    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isLoading, fetchPosts]);

  // >>> SIMPLE AUTH CHECK <<<
  const requireLogin = (actionName = 'perform this action') => {
  if (!isAuthenticated) {
    router.push('/login');
    return false;
  }
  return true;
};


  // >>> DUMMY FUNCTIONS FOR POST ACTIONS <<<
  const handleDelete = async (item) => {
    requireLogin('delete posts');
  };

  const navigateToUserDetails = (userId, userType) => {
    requireLogin('view profiles');
  };

  const handleEditForum = (item) => {
    requireLogin('edit posts');
  };

  const incrementViewCount = () => {
    // Do nothing - view counting disabled
  };

  // >>> NAVIGATE TO NEW POST <<<
  const navigateToNewPost = () => {
    if (!requireLogin('create posts')) return;

    if (user_type === 'users') return router.push('/user-dashboard/forums/post');
    if (user_type === 'company') return router.push('/company-dashboard/forums/post');
    return router.push('/admin-dashboard/forums/post');
  };

  // Scroll to comment
  const comment_id = searchParams.get('comment_id');
  const scrollToComment = !!comment_id;

  return (
    <>
      <NavbarHome />

      <div className="w-full mx-auto min-h-screen bg-[#f5f5f5] flex gap-4 p-3">

        {/* LEFT SIDEBAR */}
        <aside className="hidden lg:block w-2/12 bg-white border border-gray-200 rounded-xl p-4 h-fit sticky top-24 space-y-6">
          <div>
            <div className="relative">
              <CiSearch className="absolute left-3 top-3 text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Search forums"
                className="w-full pl-10 py-2 border rounded-lg shadow-sm"
                onClick={() => requireLogin('search')}
                readOnly
              />
            </div>
          </div>

          <div className="space-y-3">
            <button 
              className="w-full py-2 rounded-lg bg-bme_blue text-white"
              onClick={() => requireLogin('view posts')}
            >
              Latest Posts
            </button>
            <button 
              className="w-full py-2 rounded-lg border bg-white"
              onClick={() => requireLogin('view trending posts')}
            >
              Trending 🔥
            </button>
            <button 
              className="w-full py-2 rounded-lg border bg-white"
              onClick={() => requireLogin('view your posts')}
            >
              My Posts
            </button>
          </div>

          <hr />

          <div>
            <button
              onClick={navigateToNewPost}
              className="w-full py-2 rounded-lg bg-bme_blue text-white"
            >
              Share a post
            </button>

            <textarea
              rows={3}
              placeholder="Share your thoughts..."
              className="mt-3 w-full border p-2 rounded-lg"
              onClick={() => requireLogin('create posts')}
              readOnly
            ></textarea>

            <div className="flex items-center justify-center space-x-2 mt-3">
              <button
                onClick={() => requireLogin('import')}
                className="flex items-center   justify-center px-2 py-2 bg-bme_blue text-white rounded-lg  focus:outline-none transition-all"
              >
                Import  <FaImages className="font-bold ml-1" style={{ fill: 'white' }} />
              </button>

              <button
                onClick={() => requireLogin('post')}
                className="flex items-center justify-center px-3 py-2 bg-bme_blue text-white rounded-3xl focus:outline-none transition-all"
              >
                Post
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN FEED */}
        <main
         className="w-full lg:w-7/12 space-y-4">
          {isLoading ? (
            <div className="text-center py-10">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bme_blue mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading posts...</p>
            </div>
          ) : (
            <>
              {posts.map((item, index) => (
                <RenderPostItem
                  key={item.forum_id}
                  item={item}
                  user={user}
                  index={index}
                  userProfileImage={userProfileImage}
                  imageUrls={imageUrls}
                  imageUrlsProfile={imageUrlsProfile}
                  imageUrlsThumbnail={imageUrlsThumbnail}
                  setDefaultImage={setDefaultImage}
                  handleEditForum={handleEditForum}
                  navigateToUserDetails={navigateToUserDetails}
                  incrementViewCount={incrementViewCount}
                  user_id={user_id}
                  handleDelete={handleDelete}
                  user_type={user_type}
                  scrollToComment={scrollToComment}
                  comment_id={comment_id}
                />
              ))}

              {posts.length === 0 && !isLoading && (
                <div className="text-center py-10 text-gray-500">
                  No posts found
                </div>
              )}

              {isFetching && (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bme_blue mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading more posts...</p>
                </div>
              )}
            </>
          )}
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="hidden lg:block w-3/12 bg-white border border-gray-200 rounded-xl p-4 h-fit sticky top-24">
          <AdvertisementsComp id={'00001'} />
          <hr className="my-4" />
          <AdvertisementsComp id={'00002'} />
        </aside>

      </div>
    </>
  );
};

export default ForumPostPublic;