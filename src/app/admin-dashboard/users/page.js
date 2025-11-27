import React, { Suspense } from 'react'
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import AdminUserList from './UsersList';
import apiClientAdmin from '@/app/utils/ApiClientAdmin';

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Function to fetch ALL users with pagination
const fetchAllUsersDetails = async () => {
  console.log('🔄 Fetching ALL users from AWS...');
  
  let allUsers = [];
  const imageUrls = {};
  let lastEvaluatedKey = '';
  let usersCount = '';
  let currentLastKey = null;
  let hasMore = true;
  let page = 1;

  try {
    // Fetch users in pages until we have all of them
    while (hasMore) {
      const response = await apiClientAdmin.post(
        '/adminGetAllUsers', 
        { 
          command: 'adminGetAllUsers', 
          limit: 100, // Increased limit per request
          lastEvaluatedKey: currentLastKey
        }
      );

      if (response.data.status === 'success') {
        const users = response.data.response || [];
        console.log(`📄 Page ${page}: Fetched ${users.length} users`);
        
        allUsers = [...allUsers, ...users];
        currentLastKey = response.data.lastEvaluatedKey || null;
        usersCount = response.data.count || allUsers.length; // Use count from first response
        
        // Stop if no more pages
        hasMore = !!currentLastKey;
        page++;
        
        // Safety limit to prevent infinite loops
        if (page > 10) {
          console.warn('⚠️ Reached safety limit of 10 pages');
          break;
        }
      } else {
        console.error('❌ API Error:', response.data.status_message);
        break;
      }
    }

    console.log(`📊 Total users fetched: ${allUsers.length}, AWS count: ${usersCount}`);

    // Fetch images for all users (you might want to limit this for performance)
    const usersToFetchImages = allUsers.slice(0, 100); // Limit to first 100 for performance
    const imagePromises = usersToFetchImages.map(async (user) => {
      if (user.fileKey) {
        try {
          const res = await apiClient.post(
            process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, 
            {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: user.fileKey,
            }
          );
          
          if (res.data) {
            imageUrls[user.user_id] = res.data;
          }
        } catch (error) {
          console.warn(`⚠️ No image for user ${user.user_id}`);
        }
      }
      return null;
    });

    await Promise.allSettled(imagePromises);

    return {
      allPosts: allUsers,
      imageUrls,
      lastEvaluatedKey: currentLastKey, // This will be null if we fetched all
      usersCount: usersCount || allUsers.length,
      timestamp: Date.now()
    };

  } catch (error) {
    console.error('💥 Error fetching users:', error);
    return {
      allPosts: [],
      imageUrls: {},
      lastEvaluatedKey: '',
      usersCount: '0',
      timestamp: Date.now(),
      error: error.message
    };
  }
};

const Page = async () => {
  const usersData = await fetchAllUsersDetails();

  return (
    <Suspense fallback={<Loader />}>
      <AdminUserList
        initialUsers={usersData.allPosts}
        initialImageUrls={usersData.imageUrls}
        initiallastEvaluatedKey={usersData.lastEvaluatedKey}
        usersCount={usersData.usersCount}
        timestamp={usersData.timestamp}
        error={usersData.error}
      />
    </Suspense>
  );
};

export default Page;