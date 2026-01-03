'use client'

import React, { useState, useEffect, useContext } from 'react';
import { RiDeleteBin5Line } from "react-icons/ri";
import { CiSearch } from 'react-icons/ci'; // Make sure you have this icon library or adjust accordingly
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';

const AdminUserList = ({ allPosts, imageUrls }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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

  useEffect(() => {
    if (allPosts) {
      setPosts(allPosts);
    }
  }, [allPosts]);

  const handleSearch = () => {
    // Filter users based on search query (e.g., by name or other attributes)
    return posts.filter((candidate) =>
      `${candidate.first_name} ${candidate.last_name}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  };

 const navigateToDetails = useCallback((user) => {
  if (!user) return;

  const slug = `${user.first_name}-${user.last_name}`
    .toLowerCase()
    .replace(/\s+/g, '-');

  // ✅ ALWAYS update storage before navigation
  sessionStorage.setItem(
    'admin_selected_user',
    JSON.stringify({
      user_id: user.user_id,
      slug
    })
  );

  router.push(`/admin-dashboard/users/${slug}`);
}, [router]);


  const filteredPosts = handleSearch();

  const handleDelete = async (item) => {

    const user_id = item.user_id
    const confirmDelete = window.confirm("Are you sure you want to delete this user account?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/deleteAccount', {
          command: "deleteAccount",
          user_phone_number: item.user_phone_number,
        });

        if (response.data.status === 'success') {
          setPosts((prevPosts) => {
            return prevPosts.filter(post => post.user_id !== user_id);
          });
          // fetchAllUsersDetails()
          toast.success("The user account and account related data been successfully deleted.");
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
    }
  };

  if (loading) {
    return <Loader />;

  }

  return (
    <div className="mx-4 md:mx-auto px-4">

      {/* Search bar */}
      <div className="relative w-full max-w-sm mx-auto my-4">
        {!searchQuery && (
          <CiSearch style={{ fill: '#D1D5DB' }} className="absolute left-[11%] top-1/2 transform -translate-y-1/2 w-6 h-6 text-text_grey" />
        )}
        <input
          type="text"
            autoComplete="off"
          className="w-full pl-10 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bme_blue"
          placeholder="      Search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {filteredPosts?.length > 0 ? (
        <>
          <p className="mb-4 text-text_grey">
            {filteredPosts?.length} users found
          </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {filteredPosts.map((candidate) => (
    <div
      key={candidate.user_id}
      className="p-4 bg-bme_white bme-card-border rounded-lg shadow-sm hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => navigateToDetails(candidate.user_id)}
    >
      {/* Image + Delete button */}
      <div className="flex justify-center items-center mx-auto relative">
        <button
          className="absolute top-0 right-0"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(candidate);
          }}
        >
          <RiDeleteBin5Line className="w-7 h-7 text-red-500" />
        </button>
        <img
          src={imageUrls[candidate.user_id] || '/assets/images/defaultImage.jpg'}
          onContextMenu={(e) => e.preventDefault()}
          alt="Candidate"
          className="w-32 h-32 shadow-md mb-4 rounded-full object-contain"
        />
      </div>

      {/* User Info */}
      <div className="flex flex-col">
        {/* Name & Category */}
        <div className="flex flex-col justify-start mb-2">
          <span className="font-bold text-lg truncate whitespace-nowrap overflow-hidden">
            {candidate.first_name} {candidate.last_name}
          </span>
          <span className="text-sm text-text_grey truncate whitespace-nowrap overflow-hidden -mt-1">
            {candidate?.category || 'Not specified'}
          </span>
        </div>

        {/* Profile */}
        <div className="flex justify-start mb-2 items-center">
          <span className="font-bold w-28 shrink-0">Profile</span>
          <span className="mr-1">:</span>
          <span className="truncate whitespace-nowrap overflow-hidden max-w-[150px]">
            {candidate.select_your_profile || 'NULL'}
          </span>
        </div>

        {/* City */}
        <div className="flex justify-start mb-2 items-center">
          <span className="font-bold w-28 shrink-0">City</span>
          <span className="mr-1">:</span>
          <span className="truncate whitespace-nowrap overflow-hidden max-w-[150px]">
            {candidate.city || 'Not specified'}
          </span>
        </div>

        {/* State */}
        <div className="flex justify-start mb-2 items-center">
          <span className="font-bold w-28 shrink-0">State</span>
          <span className="mr-1">:</span>
          <span className="truncate whitespace-nowrap overflow-hidden max-w-[150px]">
            {candidate.state || 'Not specified'}
          </span>
        </div>

        {/* Buttons */}
        <div className="flex space-x-2 mt-2">
          <button
            className="custom-btn"
            onClick={(e) => {
              e.stopPropagation();
              navigateToDetails(candidate.user_id);
            }}
          >
            View More
          </button>
        </div>
      </div>
    </div>
  ))}
</div>

        </>
      ) : (
        <p className="text-text_grey">No candidates found</p>
      )}
    </div>
  );
};

export default AdminUserList;
