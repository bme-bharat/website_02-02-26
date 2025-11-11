

'use client'
import React, { useState, useEffect, useContext, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LoaderButton from "@/app/components/LoaderButton";
import { AuthContext } from "@/app/context/AuthContext";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import apiClient from "@/app/utils/apiClient";
import apiClientAdmin from "@/app/utils/ApiClientAdmin";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

import { FaSearch, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { RiDeleteBin5Line } from "react-icons/ri";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import Loader from "@/app/components/Loader";
import { toast } from "react-toastify";

// helper component for info rows
const InfoRow = ({ label, value }) => (
  <div className="flex justify-start mb-1">
    <span className="font-bold w-28 shrink-0 truncate whitespace-nowrap overflow-hidden">{label}</span>
    <span className="mr-1">:</span>
    <span className="truncate whitespace-nowrap overflow-hidden">{value || "Not specified"}</span>
  </div>
);


const UsersList = () => {
  const { user } = useContext(AuthContext);
  const user_type = user?.user_type;
  const user_id = user?.company_id || user?.user_id;
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [candidates, setCandidates] = useState([]);
  const [imageUrls, setImageUrls] = useState({});
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [resultCount, setResultCount] = useState(0);
  const isMounted = useRef(false);

  // ------------------------
  // Fetch candidates
  // ------------------------
const fetchCandidates = async (reset = false, query = "") => {
  if (!reset && !lastEvaluatedKey) return;
  reset ? setLoading(true) : setIsFetchingMore(true);
  setIsFetchingMoreContext(!reset);

  try {
    const trimmedQuery = query.trim();
    const isSearch = trimmedQuery.length > 0;

    let params = {};
    let endpoint = "";
    let client = apiClientAdmin; // default

    if (isSearch) {
      params = { searchQuery: trimmedQuery, command: "searchUsers",      limit: 1000, };
      endpoint = "/searchUsers";
      client = apiClient; // use different client for search
    } else {
      params = {
        command: "adminGetAllUsers",
        limit: 20,
        lastEvaluatedKey: reset ? null : lastEvaluatedKey,
      };
      endpoint = "/adminGetAllUsers";
    }

    if (user_type === "BME_ADMIN") params.access = "BME_ADMIN";

    const response = await client.post(endpoint, params);

    if (response?.data?.status === "success") {
      const newCandidates = response.data.response || [];
      const nextKey = response.data.lastEvaluatedKey || null;
      const updatedCandidates = reset
        ? newCandidates
        : [...candidates, ...newCandidates];

      setCandidates(updatedCandidates);
      setLastEvaluatedKey(nextKey);

      if (reset) setResultCount(response.data.count || newCandidates.length);
      await fetchImages(newCandidates);
    } else if (response?.data?.status === "error" && reset) {
      setCandidates([]);
      setResultCount(0);
    }
  } catch (error) {
    console.error("[FetchCandidates] Error:", error);
  } finally {
    reset ? setLoading(false) : setIsFetchingMore(false);
    setIsFetchingMoreContext(false);
  }
};


  // ------------------------
  // Fetch profile images
  // ------------------------
  const fetchImages = async (profiles) => {
    if (!Array.isArray(profiles) || profiles.length === 0) return;

    let urlsObject = {};
    await Promise.all(
      profiles.map(async (profile) => {
        if (profile?.fileKey) {
          try {
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: profile?.fileKey,
              }
            );
            if (res.data) urlsObject[profile.user_id || profile.profile_created_on] = res.data;
          } catch (error) {
            console.error('[FetchImages] Error:', error);
          }
        }
      })
    );
    setImageUrls((prev) => ({ ...prev, ...urlsObject }));
  };

  // ------------------------
  // Search handling
  // ------------------------
  const handleSearchResults = async (query) => {
    setSearchQuery(query);
    setCandidates([]);
    setLastEvaluatedKey(null);
    setResultCount(0);
    fetchCandidates(true, query);
  };

  // ------------------------
  // Infinite scroll
  // ------------------------
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200);
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 200 &&
        !isFetchingMore &&
        lastEvaluatedKey
      ) {
        fetchCandidates(false, searchQuery);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFetchingMore, lastEvaluatedKey, searchQuery]);



// Restore cached state on mount
useEffect(() => {
  if (searchParams.get("reset") === "true") {
    sessionStorage.clear();
    fetchCandidates(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.history.replaceState(null, "", window.location.pathname);
    return;
  }

  const cached = sessionStorage.getItem("adminUserList");
  const cachedKey = sessionStorage.getItem("adminUserListLastKey");
  const cachedScroll = sessionStorage.getItem("adminUserListScroll");
  const cachedImages = sessionStorage.getItem("adminUserListImageUrls");

  if (cached) {
    const savedCandidates = JSON.parse(cached);
    setCandidates(savedCandidates);
    setLastEvaluatedKey(cachedKey || null);
    setImageUrls(cachedImages ? JSON.parse(cachedImages) : {});
    setResultCount(savedCandidates.length);
    fetchImages(savedCandidates);

    // ⏳ delay restoring scroll until DOM is ready
    setTimeout(() => {
      if (cachedScroll) {
        window.scrollTo({ top: parseInt(cachedScroll), behavior: "auto" });
      }
    }, 100);
  } else {
    fetchCandidates(true);
  }

  isMounted.current = true;
}, [user_type, user_id, searchParams]);

  // ------------------------
  // Save session before unload
  // ------------------------
  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.setItem("adminUserList", JSON.stringify(candidates));
      sessionStorage.setItem("adminUserListLastKey", lastEvaluatedKey);
      sessionStorage.setItem("adminUserListScroll", window.scrollY);
      sessionStorage.setItem("adminUserListImageUrls", JSON.stringify(imageUrls));
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [candidates, lastEvaluatedKey, imageUrls]);

  // ------------------------
  // Navigate to candidate details
  // ------------------------
  const navigateToDetails = (candidateId) => {
    sessionStorage.setItem("adminUserList", JSON.stringify(candidates));
    sessionStorage.setItem("adminUserListLastKey", lastEvaluatedKey);
    sessionStorage.setItem("adminUserListScroll", window.scrollY);
    sessionStorage.setItem("adminUserListImageUrls", JSON.stringify(imageUrls));

    if (user_type === "BME_ADMIN" || user_type === "BME_EDITOR") {
      router.push(`/admin-dashboard/users/${candidateId}`);
    }
  };


const handleDelete = async (user) => {
  if (!window.confirm('Are you sure you want to delete this user account?')) return;

  try {
    const res = await apiClient.post('/delete_account_dev', {
      command: 'delete_account_dev',
      user_phone_number: user.user_phone_number,
    });

    if (res.data.status === 'success') {
      // Remove the user from the list
      setCandidates((prev) =>
        prev.filter((u) => String(u.user_id) !== String(user.user_id))
      );
 fetchCandidates(true)
    

      toast.success('User account deleted successfully.');
    } else {
      toast.error(res.data.status_message);
    }
  } catch (err) {
    console.error(err);
    toast.error('Error deleting user');
  }
};



const handleEditPress = (user) => {
  // Save session state
  sessionStorage.setItem("adminUserList", JSON.stringify(candidates));
  sessionStorage.setItem("adminUserListLastKey", lastEvaluatedKey);
  sessionStorage.setItem("adminUserListScroll", window.scrollY);
  sessionStorage.setItem("adminUserListImageUrls", JSON.stringify(imageUrls));

  const imageUrl = imageUrls[user.user_id] || "";

  // Navigate with query params
  router.push(
    `/admin-dashboard/users/edit/?profile=${encodeURIComponent(
      JSON.stringify(user)
    )}&imageUrl=${encodeURIComponent(imageUrl)}`
  );
};

  // ------------------------
  // Scroll/reset button
  // ------------------------
  const handleScrollButton = () => {
    if (showScrollTop) {
      sessionStorage.clear();
      setCandidates([]);
      setImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      fetchCandidates(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  };

  // ------------------------
  // Render
  // ------------------------
  return (
    <div className="max-w-bme w-full min-h-screen mx-auto px-4 py-6 bg-bme_grey mb-20 pb-32 relative">
      {/* Search */}
      <div className="relative mb-4 w-full md:w-80">
        <input
          type="text"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => handleSearchResults(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearchResults(searchQuery);
            if (e.key === "Escape") handleSearchResults("");
          }}
          className="p-2 pl-10 border rounded w-full"
        />
        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      </div>

      {loading && <Loader />}

      {user_type === "BME_ADMIN" && !loading && (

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
  className="p-4 bg-bme_white bme-card-border rounded-lg shadow-sm hover:shadow-lg cursor-pointer transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
  onClick={() => navigateToDetails(user.user_id)}
>
  <div className="flex justify-center items-center mx-auto relative">
    {user_type === "BME_ADMIN" && (
      <button
        className="absolute top-0 right-0"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleDelete(user);
        }}
      >
        <RiDeleteBin5Line className="w-7 h-7 text-red-500" />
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
      <span className="font-bold text-h1 truncate whitespace-nowrap overflow-hidden">
        <SearchQueryHighlighter text={user.first_name} query={searchQuery} />{" "}
        <SearchQueryHighlighter text={user.last_name} query={searchQuery} />
      </span>
      <span className="text-sm text-text_grey -mt-1 truncate whitespace-nowrap overflow-hidden">
        <SearchQueryHighlighter text={user.category} query={searchQuery} />
      </span>
    </div>

    <div className="flex justify-start mb-2">
      <span className="font-bold w-28 shrink-0 truncate whitespace-nowrap overflow-hidden">
        Contact
      </span>
      <span className="mr-1">:</span>
      <span className="truncate whitespace-nowrap overflow-hidden">
        <SearchQueryHighlighter text={user.user_phone_number} query={searchQuery} />
      </span>
    </div>

    <InfoRow
      label="Profile"
      value={user.select_your_profile}
      className="truncate whitespace-nowrap overflow-hidden"
    />
    <InfoRow label="City" value={user.city} className="truncate whitespace-nowrap overflow-hidden" />
    <InfoRow label="State" value={user.state} className="truncate whitespace-nowrap overflow-hidden" />

    <div className="flex space-x-2">
      <button
        className="custom-btn mt-4"
        onClick={(e) => {
          e.stopPropagation();
          navigateToDetails(user.user_id);
        }}
      >
        View More
      </button>
      {user_type === "BME_ADMIN" && (
        <button
          className="custom-btn mt-4"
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
   !loading && !searchQuery && <p className="text-text_grey">No users found</p>
      )}

      {lastEvaluatedKey && isFetchingMore && (
        <div className="text-center mt-6">
          <LoaderButton />
          <p className="text-text_grey">Loading more users...</p>
        </div>
      )}

      {/* Floating scroll/reset button */}
    {showScrollTop && (
  <button
    onClick={handleScrollButton}
    className="fixed z-[100] p-4 rounded-full bg-blue-500 text-white text-2xl shadow-lg hover:bg-blue-600 transition cursor-pointer 
               bottom-16 right-4 md:bottom-6 md:right-4"
    title="Scroll to Top"
  >
    <FaArrowUp />
  </button>
)}

         
    </div>
  );
};

export default UsersList;
