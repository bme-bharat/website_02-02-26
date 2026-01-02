'use client'
import React, { useEffect, useState, useContext, useRef, useCallback } from "react";
import { FaImages } from "react-icons/fa";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import Loader from "@/app/components/Loader";
import AdvertisementsComp from "@/app/components/Advertisement/AdvertisementsComp";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import LoaderButton from "@/app/components/LoaderButton";
import SearchComponent from "@/app/utils/searchComponent";
import { RenderPostItem } from "./forum_components/RenderPostItems";


const POSTS_PER_PAGE = 20;

const CompanyForumList = () => {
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

  const user_id = user.user_id;
  const user_type = user.user_type;
  const alreadyViewed = [];
  
  // Create a ref to track if we're currently fetching
  const isFetchingRef = useRef(false);
  // Ref to track scroll position
  const scrollPositionRef = useRef(0);
  // Ref to track if we should restore scroll position
  const shouldRestoreScrollRef = useRef(false);

  // State management
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const [isFetching, setIsFetching] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [choice, setChoice] = useState('latest');
  const [imageUrls, setImageUrls] = useState({});
  const [imageUrlsProfile, setImageUrlsProfile] = useState({});
  const [imageUrlsThumbnail, setImageUrlsThumbnail] = useState({});
  const [userProfileImage, setUserProfileImage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [unMuteAd, setUnMuteAd] = useState(false);

  // Use refs to track posts and avoid dependency issues
  const postsRef = useRef(posts);
  const lastEvaluatedKeyRef = useRef(lastEvaluatedKey);
  const hasMorePostsRef = useRef(hasMorePosts);

  // Update refs when state changes
  useEffect(() => {
    postsRef.current = posts;
    lastEvaluatedKeyRef.current = lastEvaluatedKey;
    hasMorePostsRef.current = hasMorePosts;
  }, [posts, lastEvaluatedKey, hasMorePosts]);

  const fetchPosts = useCallback(async (initialLoad = false) => {
    if (isLoading || isFetchingRef.current) return;
    if (!initialLoad && !hasMorePostsRef.current) return;

    // Set loading states
    if (initialLoad) {
      setIsLoading(true);
      setPosts([]);
      setLastEvaluatedKey(null);
      setHasMorePosts(true);
    } else {
      setIsFetching(true);
      isFetchingRef.current = true;
      
      // Save scroll position before fetching new posts
      scrollPositionRef.current = window.scrollY + window.innerHeight;
      shouldRestoreScrollRef.current = true;
    }

    try {
      let endpoint, payload;

      const basePayload = {
        limit: POSTS_PER_PAGE,
        lastEvaluatedKey: initialLoad ? null : lastEvaluatedKeyRef.current,
      };

      switch (choice) {
        case 'mypost':
          endpoint = "/getUsersAllForumPosts";
          payload = {
            command: "getUsersAllForumPosts",
            user_id: user_id,
            limit: POSTS_PER_PAGE,
            lastEvaluatedKey: initialLoad ? null : lastEvaluatedKeyRef.current,
          };
          break;
        case 'latest':
          endpoint = "/getAllForumPosts";
          payload = { ...basePayload, command: "getAllForumPosts", type: 'All' };
          break;
        default:
          endpoint = "/getAllForumPosts";
          payload = { ...basePayload, command: "getAllForumPosts", type: 'All' };
          break;
      }

      const response = await apiClient.post(endpoint, payload);
      const { data } = response;

      if (data.status === "success") {
        let newPosts = data.response || [];

        // Sort by posted_on date (newest first)
        newPosts.sort((a, b) => new Date(b.posted_on) - new Date(a.posted_on));
        
        // Update posts
        if (initialLoad) {
          setPosts(newPosts);
        } else {
          // Use a Set to track existing post IDs for deduplication
          const existingPostIds = new Set(postsRef.current.map(post => post.forum_id));
          const filteredNewPosts = newPosts.filter(newPost => !existingPostIds.has(newPost.forum_id));
          
          setPosts(prev => [...prev, ...filteredNewPosts]);
        }

        setHasMorePosts(newPosts.length === POSTS_PER_PAGE);
        setLastEvaluatedKey(data.lastEvaluatedKey || null);
        
        if (data.lastEvaluatedKey !== null) {
          setIsFetchingMoreContext(true);
        } else {
          setIsFetchingMoreContext(false);
        }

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
  }, [isLoading, choice, user_id, setIsFetchingMoreContext]);

  // Restore scroll position after new posts are rendered
  useEffect(() => {
    if (shouldRestoreScrollRef.current && posts.length > 0) {
      // Use requestAnimationFrame to ensure DOM is updated
      requestAnimationFrame(() => {
        // Calculate the new scroll position to maintain the same visual position
        const newScrollPosition = scrollPositionRef.current - window.innerHeight;
        window.scrollTo({
          top: newScrollPosition,
          behavior: 'auto'
        });
        shouldRestoreScrollRef.current = false;
      });
    }
  }, [posts]);

  // Use this useEffect for initial load
  useEffect(() => {
    const firstFetchPosts = async () => {
      await fetchPosts(true);
      await fetchUserProfileImage();
    };

    firstFetchPosts();
  }, [choice]);

  // Fetch images for posts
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

    // Update state with new images
    setImageUrls(prev => ({ ...prev, ...newImageUrls }));
    setImageUrlsProfile(prev => ({ ...prev, ...newImageUrlsProfile }));
    setImageUrlsThumbnail(prev => ({ ...prev, ...newImageUrlsThumbnail }));
  };

  // Fetch user profile image
  const fetchUserProfileImage = async () => {
    if (user.fileKey) {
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

  // Set default image based on user type/gender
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
    }
    return "/assets/images/company-defaultImage.jpg";
  };

  // Improved scroll handler with better debouncing
  useEffect(() => {
    let timeoutId = null;
    
    const handleScroll = () => {
      // Clear previous timeout
      if (timeoutId) clearTimeout(timeoutId);
      
      // Set new timeout
      timeoutId = setTimeout(() => {
        const scrollTop = document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = document.documentElement.clientHeight;
        
        // Check if we're near the bottom of the page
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

  const slugify = (text = "") => {
  if (typeof text !== "string") return "";
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
};

const navigateToUserDetails = (item) => {
  if (!item?.user_id) return;

  const slug = slugify(item.author || "");

  sessionStorage.setItem(
    "admin_selected_user",
    JSON.stringify({ user_id: item.user_id })
  );

  const isCompany = item.author_type === "company";

  router.push(
    isCompany
      ? `/admin-dashboard/company/${slug}`
      : `/admin-dashboard/users/${slug}`
  );
};





  const handleAddtoLatest = async (item) => {
    const forum_id = item.forum_id
    const confirm = window.confirm("Are you sure you want to add this post to latest?");
    if (confirm) {
      try {
        const response = await apiClient.post('/addForumToLatestPost', {
          command: "addForumToLatestPost",
          user_id: user.user_id,
          forum_id: forum_id,
        });
        if (response.data.status === 'SUCCESS') {

          toast.success("The post has been successfully added to Latest.");
          setPosts((prev) => {
            return prev.filter((item) => item.forum_id != forum_id)
          })

        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error while adding to trending post");
      }
    }
  };

  const handleAddtoTrending = async (item) => {
    const forum_id = item.forum_id
    const confirm = window.confirm("Are you sure you want to add this post to trending?");
    if (confirm) {
      try {
        const response = await apiClient.post('/addForumToTrendingPost', {
          command: "addForumToTrendingPost",
          user_id: user.user_id,
          forum_id: forum_id,
        });
        if (response.data.status === 'SUCCESS') {
          toast.success("The post has been successfully added to trending.");
          setPosts((prev) => {
            return prev.filter((item) => item.forum_id != forum_id)
          })


        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error while adding to trending post");
      }
    }
  };
  // Increment view count
  const incrementViewCount = async (forumId) => {
    if (!forumId) return;
    if (alreadyViewed.includes(forumId)) {
      console.warn("View count already incremented for this forum post");
      return;
    }
    try {
      await apiClient.post('/forumViewCounts', {
        command: 'forumViewCounts',
        forum_id: forumId,
      });
      alreadyViewed.push(forumId);
    } catch (error) {
      console.error("Error incrementing view count", error);
    }
  };

  // Handle post edit
  const handleEditForum = (item) => {
    router.push(`/admin-dashboard/forums/edit/?forum_id=${encodeURIComponent(item.forum_id)}`);
    
  };

  // Handle post deletion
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
          setPosts(prev => prev.filter(post => post.forum_id !== forum_id));
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
    }
  };

  const handleSearchResults = async (results) => {
    setLastEvaluatedKey(null);
    setHasMorePosts(false);
    await fetchImagesForPosts(results);
    setPosts(results);
  };

  useEffect(() => {

    if (searchQuery.trim().length === 0) {
      fetchPosts(true)
    }
  }, [searchQuery]);
  
  // Main render
  return (
    <div className="flex flex-col sm:flex-row justify-center py-2 bg-bme_grey mx-auto w-full ">

      {/* Sidebar*/}
      <div className="w-full md:w-2/12 bg-bme_white p-3 pt-3 mt-3 mb-8 rounded-lg h-auto md:h-screen sticky top-24 space-y-6 hidden lg:block border border-gray-300">
        <div className="flex flex-col justify-between gap-2 items-center mb-6">
          {/* Search */}
          <div className="max-w-sm w-full mt-4 mx-auto sm:mt-0">
            <div className="relative">
              <SearchComponent
                searchKeys={['forum_body']}
                onQueryChange={(setQuery) => setSearchQuery(setQuery)}
                onSearchResults={handleSearchResults}
                searchQuery={searchQuery}
                endpoint='/searchForumPosts'
                command='searchForumPosts'
                placeholder='Search ..'
                showCount={true}
              />
              {searchQuery && (
                <p className=" mb-4 text-text_grey -mt-3">
                  {posts?.length} posts found
                </p>
              )}
            </div>
          </div>

          {/* Filter Buttons */}
          <div className="w-full mt-1">
            <button
              onClick={() => setChoice('latest')}
              className={`flex w-full items-center justify-center custom-btn text-center ${choice === "latest" ? "bg-bme_blue text-white hover:bg-bme_blue font-bold hover:text-white" : "bg-bme_white"}`}
            >
              Posts
            </button>
          </div>


          <div className="w-full">
            <button
              onClick={() => setChoice('mypost')}
              className={`flex w-full items-center justify-center custom-btn text-center ${choice === "mypost" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"}`}
            >
              My posts
            </button>
          </div>

          <hr className="w-full h-[0.5px] bg-gray-300 border-0 rounded my-2" />

          <div className="w-full">
            <button
              onClick={() => router.push(`/admin-dashboard/forums/post`)}
              className="flex w-full items-center justify-center custom-btn text-center "
            >
              Share a post
            </button>

            <div onClick={() => {
              router.push('/admin-dashboard/forums/post')
            }} className="flex flex-col items-end justify-end m-0 space-x-2 md:space-x-4 w-full max-w-md p-0">
              <textarea
                className="w-full p-3 mt-4 text-base border bme-input border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bme_blue "
                placeholder="Share your thoughts..."
                rows="2"
              />
              <div className="flex items-center justify-center space-x-2 mt-3">
                <button
                  onClick={() => router.push('/admin-dashboard/forums/post')}
                  className="flex items-center justify-center px-3 py-2 bg-bme_blue text-white rounded-3xl focus:outline-none transition-all "
                >
                  Import  <FaImages className="font-bold ml-1 fill-white" />
                </button>

                <button
                  onClick={() => router.push('/admin-dashboard/forums/post')}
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
      <div className="w-full md:w-7/12 p-3 pt-0 md:p-4 md:pt-0 md:mt-3 min-h-screen pb-36">
        {/* Mobile Search */}
        <div className="flex flex-col sm:flex-row mt-3 sm:mt-0 justify-between sm:justify-center sm:gap-2 items-center mb-6 lg:hidden">
          <div className="max-w-md w-full mx-auto ">
            <div className="relative">
              <SearchComponent
                searchKeys={['forum_body']}
                onQueryChange={(setQuery) => setSearchQuery(setQuery)}
                onSearchResults={handleSearchResults}
                searchQuery={searchQuery}
                endpoint='/searchForumPosts'
                command='searchForumPosts'
                placeholder='Search ..'
                showCount={true}
              />
            </div>
          </div>
          <div className="flex justify-center items-center w-full gap-2 mt-4">
            <div className="w-full">
              <button
                onClick={() => setChoice('latest')}
                className={`flex w-full items-center justify-center custom-btn text-center ${choice === "latest" ? "bg-bme_blue text-white hover:bg-bme_blue font-bold hover:text-white" : "bg-bme_white"}`}
              >
                Posts
              </button>
            </div>

            <div className="w-full">
              <button
                onClick={() => setChoice('mypost')}
                className={`flex w-full items-center justify-center custom-btn text-center ${choice === "mypost" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"}`}
              >
                My posts
              </button>
            </div>
          </div>

        </div>

        {/* Loading State */}


        {/* Posts List */}
        {posts?.map((item, index) => {
          return (
            <div key={`${item.forum_id}-${index}`}>
              <RenderPostItem
                item={item}
                user={user}
                index={index}
                userProfileImage={userProfileImage}
                imageUrls={imageUrls}
                imageUrlsProfile={imageUrlsProfile}
                imageUrlsThumbnail={imageUrlsThumbnail}
                setDefaultImage={setDefaultImage}
                handleEditForum={handleEditForum}
                handleDelete={handleDelete}
                navigateToUserDetails={navigateToUserDetails}
                incrementViewCount={incrementViewCount}
                user_id={user_id}
                user_type={user_type}
                searchQuery={searchQuery}
                handleAddtoLatest={handleAddtoLatest}
                handleAddtoTrending={handleAddtoTrending}
              />
            </div>
          );
        })}


        {/* Load More Indicator */}
        {isLoading ? (
          <Loader />
        ) : posts?.length === 0 ? (
          <div className="text-center py-4 text-text_grey">
            No posts found
          </div>
        ) : hasMorePosts && isFetching ? (
          <div className="text-center mt-6">
            <LoaderButton />
            <p className="text-text_grey">Loading more posts...</p>
          </div>
        ) : null}
      </div>

      {/* Advertisement - Desktop */}
      <div className="w-full md:w-3/12 bg-bme_white p-3 pt-3 mt-3 mb-8 rounded-lg h-auto md:h-screen sticky top-24 space-y-6 hidden lg:block border border-gray-300">
        <div className="flex flex-col justify-between gap-6 items-center mb-6 " >
          <div className="flex flex-col gap-6 text-center  ">
            <AdvertisementsComp id={'00001'} setUnMuteAd={setUnMuteAd} unMuteAd={unMuteAd} />
            <hr className=" border-gray-300" />
            <AdvertisementsComp id={'00002'} setUnMuteAd={setUnMuteAd} unMuteAd={unMuteAd} />
          </div>
        </div>
      </div>

      <CustomToastContainer />
    </div>
  );
};

export default CompanyForumList;