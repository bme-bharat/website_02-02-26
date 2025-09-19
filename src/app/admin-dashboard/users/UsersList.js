'use client';

import React, { useState, useEffect, useContext } from 'react';
import { RiDeleteBin5Line } from 'react-icons/ri';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import { FetchMoreContext } from '@/app/context/FetchMoreContext';
import apiClient from '@/app/utils/apiClient';
import apiClientAdmin from '@/app/utils/ApiClientAdmin';
import LoaderButton from '@/app/components/LoaderButton';
import { toast } from 'react-toastify';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import SearchComponent from '@/app/utils/searchComponent';
import SearchQueryHighlighter from '@/app/utils/SearchQueryHighlighter';
import UserProfileImage from '@/app/components/UI/UserProfileImage';

const AdminUserList = () => {
  const router = useRouter();
  const { user } = useContext(AuthContext);
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);

  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [imageUrls, setImageUrls] = useState({});
  const [usersCount, setUsersCount] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  useEffect(() => {
    if (!user || (Array.isArray(user) && user.length === 0)) router.push('/');
  }, [user, router]);


  const user_type = user.user_type ? user.user_type : 'BME_EDITOR'

  useEffect(() => {
    const handleScroll = () => {
      if (
        !isFetchingMore &&
        lastEvaluatedKey &&
        !searchQuery.trim() &&
        !isSearching &&
        window.innerHeight + window.scrollY + 500 >= document.body.offsetHeight
      ) {
        fetchMoreUsers();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey, isSearching]);

  const fetchMoreUsers = async () => {
    setIsFetchingMore(true);
    try {
      const res = await apiClientAdmin.post('/adminGetAllUsers', {
        command: 'adminGetAllUsers',
        limit: 20,
        lastEvaluatedKey,
      });

      if (res.data.status === 'success') {
        const { response: users, lastEvaluatedKey: lek, count } = res.data;
     setAllUsers((prev) => {
        const ids = new Set(prev.map((u) => u.user_id));
        const newUsers = users.filter((u) => !ids.has(u.user_id));
        return [...prev, ...newUsers];
      });

      setFilteredUsers((prev) => {
        const ids = new Set(prev.map((u) => u.user_id));
        const newUsers = users.filter((u) => !ids.has(u.user_id));
        return [...prev, ...newUsers];
      });

        await loadImageUrls(users);
        setLastEvaluatedKey(lek || null);
        setUsersCount(count || allUsers.length + users.length);
        setIsFetchingMoreContext(!!lek);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load more users');
    } finally {
      setIsFetchingMore(false);
    }
  };

  const loadImageUrls = async (users) => {
    const newUrls = {};
    await Promise.all(
      users.map(async (user) => {
        if (user.fileKey) {
          try {
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: user.fileKey,
              }
            );
            if (res.data) newUrls[user.user_id] = res.data;
          } catch (err) {
            console.error('Image URL fetch failed', err);
          }
        }
      })
    );
    setImageUrls((prev) => ({ ...prev, ...newUrls }));
  };

  const handleSearchResults = async (results) => {
    setIsSearching(true);
    setLastEvaluatedKey(null);
    setFilteredUsers([]);
    await loadImageUrls(results);
    setFilteredUsers(results);
    setUsersCount(results.length);
  };

  useEffect(() => {
    if (searchQuery === '') {
      setIsSearching(false);
      fetchMoreUsers()
    }
  }, [searchQuery]);

  const handleDelete = async (user) => {
    if (window.confirm('Are you sure you want to delete this user account?')) {
      try {
        const res = await apiClient.post('/delete_account_dev', {
          command: 'delete_account_dev',
          user_phone_number: user.user_phone_number,
        });

        if (res.data.status === 'success') {

          setFilteredUsers((prev) =>
            prev.filter((u) => String(u.user_id) !== String(user.user_id))
          );
          window.location.reload()
          toast.success('User account deleted successfully.');
        } else {
          toast.error(res.data.status_message);
        }
      } catch (err) {
        console.error(err);
        toast.error('Error deleting user');
      }
    }
  };

  const navigateToDetails = (id) => router.push(`/admin-dashboard/users/${id}`);

  const handleEditPress = (user) => {
    const imageUrl = imageUrls[user.user_id] || '';

    router.push(
      `/admin-dashboard/users/edit/?profile=${encodeURIComponent(
        JSON.stringify(user)
      )}&imageUrl=${encodeURIComponent(imageUrl)}`
    );
   
  };

  if (loading) return <LoaderButton />;

  return (
    <div className="md:mx-auto px-4 py-8 bg-bme_grey max-w-bme mx-auto mb-20 pb-36">
      <div className="max-w-xs w-full relative">
        <SearchComponent
          searchKeys={['category', 'first_name', 'last_name']}
          onQueryChange={setSearchQuery}
          onSearchResults={handleSearchResults}
          serchQuery={searchQuery}
          endpoint="/searchUsers"
          command="searchUsers"
          placeholder="Search profiles .."
          showCount={true}
        />
      </div>

      {filteredUsers?.length > 0 ? (
        <>
          {!loading && (
            <p className="my-4 text-text_grey">{usersCount} users found</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 min-h-screen">
            {filteredUsers.map((user) => (
              <div
                key={user.user_id}
                className="p-4 bg-bme_white bme-card-border rounded-lg shadow-sm hover:shadow-lg cursor-pointer transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
                onClick={() => navigateToDetails(user.user_id)}
              >
                <div className="flex justify-center items-center mx-auto relative">

                  {user_type === 'BME_ADMIN' && (
                    <button
                      className="absolute top-0 right-0"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(user);
                      }}
                    >
                      <RiDeleteBin5Line className="w-7 h-7  text-red-500" />
                    </button>
                  )}

                  <UserProfileImage
                    imageUrl={imageUrls[user.user_id]}
                    name={user?.first_name}
                    fileKey={user.fileKey}
                    size={128}
                    fontSize={50}
                    className='my-2'
                  />
                </div>

                <div className="flex flex-col">
                  <div className="flex flex-col justify-start mb-2">
                    <span className="font-bold text-h1">
                      <SearchQueryHighlighter text={user.first_name} query={searchQuery} /> {" "}
                      <SearchQueryHighlighter text={user.last_name} query={searchQuery} />
                    </span>
                    <span className="text-sm text-text_grey -mt-1">
                      <SearchQueryHighlighter text={user.category} query={searchQuery} />
                    </span>
                  </div>
                  <div className="flex justify-start mb-2">
                    <span className="font-bold w-28 shrink-0">contact</span>
                    <span className="mr-1">:</span>
                    <span>
                      <SearchQueryHighlighter text={user.user_phone_number} query={searchQuery} />
                    </span>
                  </div>
                  <InfoRow label="Profile" value={user.select_your_profile} />
                  <InfoRow label="City" value={user.city || 'Not specified'} />
                  <InfoRow label="State" value={user.state} />

                  <div className="flex space-x-2">
                    <button className="custom-btn mt-4" onClick={(e) => { e.stopPropagation(); navigateToDetails(user.user_id); }}>View More</button>
                    {user_type === 'BME_ADMIN' && (
                      <button className="custom-btn mt-4" onClick={(e) => { e.stopPropagation(); handleEditPress(user); }}>Edit</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {lastEvaluatedKey && isFetchingMore && (
            <div className="text-center mt-6">
              <LoaderButton />
              <p className="text-text_grey">Loading more users...</p>
            </div>
          )}
        </>
      ) : (
        <p className="text-text_grey h-screen mt-4">No users found</p>
      )}

      <CustomToastContainer />
    </div>
  );
};

const InfoRow = ({ label, value }) => (
  <div className="flex justify-start mb-2">
    <span className="font-bold w-28 shrink-0">{label}</span>
    <span className="mr-1">:</span>
    <span>{value?.slice(0, 18) || 'NULL'}{value?.length > 18 && '..'}</span>
  </div>
);

export default AdminUserList;