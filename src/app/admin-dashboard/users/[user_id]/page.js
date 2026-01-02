'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminUserDetails from './UserDetails';
import Loader from '@/app/components/Loader';

const Page = () => {
  const router = useRouter();
  const [userId, setUserId] = useState(null);

  useEffect(() => {
  const stored = sessionStorage.getItem('admin_selected_user');

  if (!stored) {
    router.replace('/admin-dashboard/users');
    return;
  }

  const user = JSON.parse(stored);
  setUserId(user.user_id);
}, [router]);


  if (!userId) return <Loader />;

  return (
    <AdminUserDetails
      key={userId}     // ✅ ensures clean re-render
      user_id={userId}
    />
  );
};

export default Page;
