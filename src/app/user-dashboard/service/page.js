import ServiceList from '@/app/company-dashboard/service/user-service-components/service_list';
import React, { Suspense } from 'react'


export const metadata = {
  title: 'All Services',
  openGraph: {
    title: 'All Services',
    url: `https://bmebharat.com/user-dashboard/service/`,
  },
  twitter: {
    title: 'All Services',
    url: `https://bmebharat.com/user-dashboard/service/`,
    card: 'summary_large_image',
  },
};



const page = async () => {

  return (
    <ServiceList />
  )
}

export default page
export const dynamic = "force-dynamic";
