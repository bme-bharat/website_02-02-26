import MyServiceEnquiryList from '@/app/components/Service/MyServiceEnquiryList';
import React, { Suspense } from 'react'

export const metadata = {
  title: 'All service'
};



const page = async () => {

  return (
      <MyServiceEnquiryList/>
  )
}

export default page

export const dynamic = "force-dynamic";
