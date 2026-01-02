'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CompanyGetJobseekerDetails from '../../../components/JobSeekers/CompanyGetJobseekerDetails';
import apiClient from '@/app/utils/apiClient';
import Loader from '@/app/components/Loader';

const fetchJobProfile = async (user_id) => {
  try {
    const response = await apiClient.post('/getJobProfiles', {
      command: 'getJobProfiles',
      user_id,
    });

    const posts = response?.data?.response?.[0] || null;
    let imageUrl = '';

    if (posts?.fileKey) {
      const imgRes = await apiClient.post(
        process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
        {
          command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
          key: posts.fileKey,
        }
      );
      imageUrl = imgRes?.data || '';
    }

    return { posts, imageUrl };
  } catch (error) {
    console.error('Error fetching the job profile:', error);
    return { posts: null, imageUrl: '' };
  }
};

export default function Page() {
  const router = useRouter();
  const [data, setData] = useState(null);

  useEffect(() => {
    // 🔑 ID sessionStorage nunchi thisukuntunnam
    const stored = sessionStorage.getItem('selected_job_seeker');

    if (!stored) {
      router.replace('/company-dashboard/job-seekers');
      return;
    }

    const { user_id } = JSON.parse(stored);

    fetchJobProfile(user_id).then((res) => {
      setData(res);
    });
  }, [router]);

  if (!data) {
    return <Loader />;
  }

  return (
    <CompanyGetJobseekerDetails
      posts={data.posts}
      imageUrl={data.imageUrl}
    />
  );
}
