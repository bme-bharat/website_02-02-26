'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import AdminUserDetails from './UserDetails';

const fetchUserData = async (user_id) => {
  let profile = '';
  let imgUrl = '';

  try {
    const response = await apiClient.post('/getUserDetails', {
      command: 'getUserDetails',
      user_id,
    });

    profile = response.data.status_message;

    const profileKey = profile?.fileKey;
    if (profileKey) {
      const res = await apiClient.post(
        process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
        {
          command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
          key: profileKey,
        }
      );

      if (res.status === 200) {
        imgUrl = res.data;
      }
    }

    return { profile, imgUrl };
  } catch (error) {
    console.error('Error fetching user details:', error);
    return { profile: '', imgUrl: '' };
  }
};

const Page = () => {
  const [userId, setUserId] = useState(null);
  const [profile, setProfile] = useState('');
  const [imgUrl, setImgUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔥 SAME LOGIC AS COMPANIES / RESOURCES
    const storedUserId = localStorage.getItem('USER_PROFILE_ID');

    if (!storedUserId) {
      setLoading(false);
      return;
    }

    setUserId(storedUserId);

    const loadUser = async () => {
      const { profile, imgUrl } = await fetchUserData(storedUserId);
      setProfile(profile);
      setImgUrl(imgUrl);
      setLoading(false);
    };

    loadUser();

    // optional cleanup
    return () => {
      // localStorage.removeItem('USER_PROFILE_ID');
    };
  }, []);

  if (loading) {
    return <Loader />;
  }

  if (!userId || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <p className="text-text_grey mb-3">No user profile available.</p>
        <a href="/" className="custom-btn">Home</a>
      </div>
    );
  }

  return (
    <Suspense fallback={<Loader />}>
      <AdminUserDetails profile={profile} imgurl={imgUrl} />
    </Suspense>
  );
};

export default Page;
