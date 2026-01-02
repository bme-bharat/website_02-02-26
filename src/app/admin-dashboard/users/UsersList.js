'use client'
import React, { useState, useEffect, useContext, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import LoaderButton from "@/app/components/LoaderButton";
import { AuthContext } from "@/app/context/AuthContext";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import apiClient from "@/app/utils/apiClient";
import apiClientAdmin from "@/app/utils/ApiClientAdmin";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import { FaSearch, FaArrowUp, FaSync } from "react-icons/fa";
import { RiDeleteBin5Line } from "react-icons/ri";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import Loader from "@/app/components/Loader";
import { toast } from "react-toastify";

const InfoRow = ({ label, value }) => (
  <div className="flex justify-start mb-1">
    <span className="font-bold w-28 shrink-0 truncate whitespace-nowrap overflow-hidden">{label}</span>
    <span className="mr-1">:</span>
    <span className="truncate whitespace-nowrap overflow-hidden">{value || "Not specified"}</span>
  </div>
);

const UsersList = ({ 
  initialUsers = [], 
  initialImageUrls = {}, 
  initiallastEvaluatedKey = null, 
  usersCount = 0,
  timestamp,
  error 
}) => {
  const { user } = useContext(AuthContext);
  const user_type = user?.user_type;
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const router = useRouter();

  // Initialize with live data from server
  const [candidates, setCandidates] = useState(initialUsers);
  const [imageUrls, setImageUrls] = useState(initialImageUrls);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(initiallastEvaluatedKey);
  const [resultCount, setResultCount] = useState(usersCount); // Live count from AWS
  const [loading, setLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  const scrollTimer = useRef(null);

  // Fetch profile images
  const fetchImages = useCallback(async (profiles) => {
    if (!Array.isArray(profiles) || profiles.length === 0) return;

    const urlsObject = {};
    
    await Promise.allSettled(
      profiles.map(async (profile) => {
        if (profile?.fileKey) {
          try {
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: profile.fileKey,
              }
            );
            if (res.data) {
              urlsObject[profile.user_id] = res.data;
            }
          } catch (error) {
            console.warn(`No image for user ${profile.user_id}`);
          }
        }
      })
    );

    setImageUrls(prev => ({ ...prev, ...urlsObject }));
  }, []);

  // Fetch users - always gets live data from AWS
  const fetchCandidates = useCallback(async (reset = false, query = "") => {
    if (!reset && !lastEvaluatedKey) return;
    console.log("query received",query)
    
    reset ? setLoading(true) : setIsFetchingMore(true);
    setIsFetchingMoreContext(!reset);

    try {
      const trimmedQuery = query.trim();
      const isSearch = trimmedQuery.length > 0;

      let params = {};
      let endpoint = "";
      let client = apiClientAdmin;

      if (isSearch) {
        params = { 
          searchQuery: trimmedQuery, 
          command: "searchUsers", 
          limit: 1000,
          // No cache busting - let AWS handle the search
        };
        endpoint = "/searchUsers";
        client = apiClient;
      } else {
        params = {
          command: "adminGetAllUsers",
          limit: 20,
          lastEvaluatedKey: reset ? null : lastEvaluatedKey,
          // No cache busting - we want live AWS data
        };
        endpoint = "/adminGetAllUsers";
      }
      console.log("PARAMS",params)
      if (user_type === "BME_ADMIN") params.access = "BME_ADMIN";

      const response = await client.post(endpoint, params);
      console.log("Responseee",response.data)

      if (response?.data?.status === "success") {
        const newCandidates = response.data.response || [];
        const nextKey = response.data.lastEvaluatedKey || null;
        
        // console.log('📥 AWS Response:', { 
        //   users: newCandidates.length, 
        //   totalCount: response.data.count,
        //   hasMore: !!nextKey
        // });

        if (reset) {
        setCandidates(newCandidates);
        setResultCount(response.data.count || newCandidates.length);

        // 🔥 FIX: If no results, clear UI properly
        if (newCandidates.length === 0) {
          setCandidates([]);
        }
      }
      else {
          setCandidates(prev => [...prev, ...newCandidates]);
        }
        
        setLastEvaluatedKey(nextKey);
        await fetchImages(newCandidates);

      } else if (response?.data?.status === "error") {
        console.error('AWS API Error:', response.data);
        toast.error("Failed to fetch users data");
      }
    } catch (error) {
      console.error("[FetchCandidates] Error:", error);
      toast.error("Network error fetching users");
    } finally {
      reset ? setLoading(false) : setIsFetchingMore(false);
      setIsFetchingMoreContext(false);
    }
  }, [lastEvaluatedKey, user_type, fetchImages]);

  // Refresh function - gets fresh data from AWS
  const handleRefresh = useCallback(async () => {
    setLoading(true);
    
    try {
      await fetchCandidates(true);
      toast.success("Data refreshed with latest users");
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchCandidates]);

  // Search handling
  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    console.log("handle search is called",query)

    
    if (scrollTimer.current) {
      clearTimeout(scrollTimer.current);
    }
    
 
   fetchCandidates(true, query);

  }, [fetchCandidates]);

  const slugify = (text) =>
  text.toLowerCase().replace(/\s+/g, '-');

  // Handle user navigation
  const navigateToDetails = useCallback((user) => {
  if (!user) return;

  const slug = slugify(`${user.first_name}-${user.last_name}`);

  if (user_type === "BME_ADMIN" || user_type === "BME_EDITOR") {
    // 🔑 store user data for details page
    sessionStorage.setItem(
      'admin_selected_user',
      JSON.stringify(user)
    );

    // 🚀 navigate using slug (no state param)
    router.push(`/admin-dashboard/users/${slug}`);
  }
}, [user_type, router]);

  // Handle edit
  const handleEditPress = useCallback((user) => {
    const imageUrl = imageUrls[user.user_id] || "";
    router.push(
      `/admin-dashboard/users/edit/?profile=${encodeURIComponent(
        JSON.stringify(user)
      )}&imageUrl=${encodeURIComponent(imageUrl)}`
    );
  }, [imageUrls, router]);

  // Handle delete - updates count dynamically
  const handleDelete = useCallback(async (user) => {
    if (!window.confirm('Delete this user account?')) return;

    try {
      const res = await apiClient.post('/delete_account_dev', {
        command: 'delete_account_dev',
        user_phone_number: user.user_phone_number,
      });

      if (res.data.status === 'success') {
        // Update local state immediately
        setCandidates(prev => prev.filter(u => String(u.user_id) !== String(user.user_id)));
        setResultCount(prev => prev - 1); // Decrease count dynamically
        toast.success('User deleted successfully.');
        
        // Refresh to ensure we have latest data
        setTimeout(handleRefresh, 500);
      } else {
        toast.error(res.data.status_message);
      }
    } catch (err) {
      console.error(err);
      toast.error('Error deleting user');
    }
  }, [handleRefresh]);

  // Load more on scroll
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200);
      
      if (scrollTimer.current) {
        clearTimeout(scrollTimer.current);
      }
      
      scrollTimer.current = setTimeout(() => {
        if (
          window.innerHeight + window.scrollY >= document.body.offsetHeight - 300 &&
          !isFetchingMore &&
          lastEvaluatedKey &&
          !searchQuery
        ) {
          fetchCandidates(false, searchQuery);
        }
      }, 100);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimer.current) clearTimeout(scrollTimer.current);
    };
  }, [isFetchingMore, lastEvaluatedKey, searchQuery, fetchCandidates]);

  // Initial load with server data
  useEffect(() => {
    if (initialUsers.length > 0) {
      setCandidates(initialUsers);
      setResultCount(usersCount);
    }
  }, [initialUsers, usersCount]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (scrollTimer.current) clearTimeout(scrollTimer.current);
    };
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="max-w-bme w-full min-h-screen mx-auto px-4 py-6 bg-bme_grey mb-20 pb-32 relative">
      {/* Header with live count */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users Management</h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-lg text-gray-700">
              Total Users: <span className="font-semibold">{resultCount}</span>
            </p>
          </div>
        </div>
        
        {/* <button
          onClick={handleRefresh}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <FaSync className={loading ? "animate-spin" : ""} />
          {loading ? "Refreshing..." : "Refresh"}
        </button> */}
      </div>

      {/* Search */}
      <div className="relative mb-4 w-full md:w-80">
        <input
          type="text"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="p-2 pl-10 border rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      </div>

      {loading && <Loader />}

      {user_type === "BME_ADMIN" && searchQuery && !loading && (
        <p className="mb-4 text-text_grey">
          {resultCount > 0 ? `${resultCount} users found` : "No users found"}
        </p>
      )}


      {/* Users list */}
      {candidates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {candidates.map((user) => (
            <div
              key={user.user_id}
              className="p-4 bg-bme_white bme-card-border rounded-lg shadow-sm hover:shadow-lg cursor-pointer transition-all duration-300"
              onClick={() => navigateToDetails(user)}
            >
              <div className="flex justify-center items-center mx-auto relative">
                {user_type === "BME_ADMIN" && (
                  <button
                    className="absolute top-0 right-0 z-10 p-1 bg-white rounded-full shadow-md hover:bg-red-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(user);
                    }}
                  >
                    <RiDeleteBin5Line className="w-5 h-5 text-red-500" />
                  </button>
                )}

                <UserProfileImage
                  imageUrl={imageUrls[user.user_id]}
                  name={user?.first_name}
                  fileKey={user.fileKey}
                  size={128}
                  fontSize={50}
                  className="my-2"
                />
              </div>

              <div className="flex flex-col">
                <div className="flex flex-col justify-start mb-2">
                  <span className="font-bold text-h1 truncate">
                    {user.first_name} {user.last_name}
                  </span>
                  <span className="text-sm text-text_grey -mt-1 truncate">
                    {user.category}
                  </span>
                </div>

                <InfoRow label="Contact" value={user.user_phone_number} />
                <InfoRow label="Profile" value={user.select_your_profile} />
                <InfoRow label="City" value={user.city} />
                <InfoRow label="State" value={user.state} />

                <div className="flex space-x-2 mt-3">
                  <button
                    className="custom-btn flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateToDetails(user);
                    }}
                  >
                    View More
                  </button>
                  {user_type === "BME_ADMIN" && (
                    <button
                      className="custom-btn flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditPress(user);
                      }}
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        !loading && !searchQuery && <p className="text-text_grey text-center py-8">No users found</p>
      )}

      {lastEvaluatedKey && isFetchingMore && (
        <div className="text-center mt-6">
          <LoaderButton />
          <p className="text-text_grey">Loading more users...</p>
        </div>
      )}

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed z-[100]  rounded-full bg-gray-100 shadow-lg hover:scale-105 transition cursor-pointer 
           bottom-16 right-4 md:bottom-6 md:right-4"
          title="Scroll to Top"
        >
          <div className="relative w-12 h-12 flex items-center justify-center">
            {/* Outer circular progress ring */}
            <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 36 36">
              <path
                d="M18 2 
           a 16 16 0 1 1 0 32 
           a 16 16 0 1 1 0 -32"
                fill="none"
                stroke="#1f1f27"
                strokeWidth="2"
              />
              <path
                d="M18 2 
           a 16 16 0 1 1 0 32"
                fill="none"
                stroke="#1f1f27"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="80"
                strokeDashoffset="20"
              />
            </svg>

            {/* Up Arrow */}
            <svg width="26" height="26" viewBox="0 0 24 24">
              <path
                d="M6 14 L12 8 L18 14"
                fill="none"
                stroke="#075cab"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="100%" stopColor="#1e40af" />
                </linearGradient>
              </defs>
            </svg>


          </div>
        </button>
      )}
    </div>
  );
};

export default UsersList;