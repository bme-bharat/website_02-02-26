'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CompanyDetails from './CompanyDetails';
import Loader from '@/app/components/Loader';

const Page = () => {
  const router = useRouter();
  const [companyId, setCompanyId] = useState(null);

  useEffect(() => {
    const storedCompany = sessionStorage.getItem('admin_selected_company');

    if (!storedCompany) {
      router.push('/admin-dashboard/company');
      return;
    }

    const company = JSON.parse(storedCompany);
    setCompanyId(company.company_id);
  }, [router]);

  if (!companyId) return <Loader />;

  return (
    <CompanyDetails
      key={companyId}   // 🔥 force remount
      company_id={companyId}
    />
  );
};

export default Page;
