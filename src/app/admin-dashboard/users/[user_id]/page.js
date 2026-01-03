'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import AdminUserDetails from './UserDetails';

const fetchUserData = async (user_id) => {
  try {
    const response = await apiClient.post('/getUserDetails', {
      command: 'getUserDetails',
      user_id,
    });

    const profile = response.data?.status_message || null;
    let imgUrl = '';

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
    return { profile: null, imgUrl: '' };
  }
};

const Page = () => {
  const { user_id } = useParams(); // ✅ URL nunchi direct id
  const [profile, setProfile] = useState(null);
  const [imgUrl, setImgUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const actualUserId = user_id.split("-")[0];
  useEffect(() => {
    if (!user_id) return;

    const loadUser = async () => {
      const { profile, imgUrl } = await fetchUserData(user_id);
      setProfile(profile);
      setImgUrl(imgUrl);
      setLoading(false);
    };

    loadUser();
  }, [user_id]);

  

  if (loading) return <Loader />;

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <p className="text-text_grey mb-3">User not found.</p>
      </div>
    );
  }

  return <AdminUserDetails profile={profile} imgurl={imgUrl} />;
};

export default Page;
