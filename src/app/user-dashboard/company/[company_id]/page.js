'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CompanyDetails from './CompanyDetails';
import Loader from '@/app/components/Loader';

const Page = () => {
  const router = useRouter();
  const [companyId, setCompanyId] = useState(null);

  useEffect(() => {
    // 🔑 company data list page nunchi store chesam
    const storedCompany = sessionStorage.getItem('admin_selected_company');

    if (!storedCompany) {
      // direct URL / refresh case
      router.push('/user-dashboard/company');
      return;
    }

    try {
      const company = JSON.parse(storedCompany);

      if (!company?.company_id) {
        router.push('/user-dashboard/company');
        return;
      }

      // ✅ actual company_id set
      setCompanyId(company.company_id);
    } catch (err) {
      console.error('Invalid stored company data', err);
      router.push('/user-dashboard/company');
    }
  }, [router]);

  if (!companyId) {
    return <Loader />;
  }

  return (
    <CompanyDetails
      key={companyId}      
      company_id={companyId}
    />
  );
};

export default Page;
