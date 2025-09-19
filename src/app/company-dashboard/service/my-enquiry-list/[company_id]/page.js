import React, { Suspense } from 'react'
import ServiceList from './my_enquiry_list';

export const metadata = {
  title: 'All service'
};



const page = async () => {

  return (
      <ServiceList/>
  )
}

export default page

export const dynamic = "force-dynamic";
