'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import CompanyDetails from './CompanyDetails';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';

const Page = () => {
  const router = useRouter();
  const { company } = useParams(); // 👈 slug
  const [companyId, setCompanyId] = useState(null);

  useEffect(() => {
    // 1️⃣ Try sessionStorage first (fast)
    const stored = sessionStorage.getItem('admin_selected_company');

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.company_id) {
          setCompanyId(parsed.company_id);
          return;
        }
      } catch (e) {
        console.error('Invalid session storage');
      }
    }

    // 2️⃣ Fallback → slug → backend
    const fetchCompany = async () => {
      try {
        const res = await apiClient.post('/getCompanyBySlug', {
          command: 'getCompanyBySlug',
          slug: company, // 👈 "apollo-hospitals"
        });

        if (res.data.status === 'success') {
          const data = res.data.response;

          setCompanyId(data.company_id);

          sessionStorage.setItem(
            'admin_selected_company',
            JSON.stringify(data)
          );
        } else {
          router.push('/user-dashboard/company');
        }
      } catch (err) {
        console.error(err);
        router.push('/user-dashboard/company');
      }
    };

    fetchCompany();
  }, [company, router]);

  if (!companyId) return <Loader />;

  return <CompanyDetails
   key={companyId}      
      company_id={companyId} />;
};

export default Page;
