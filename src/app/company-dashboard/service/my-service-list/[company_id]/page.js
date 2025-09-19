import React, { Suspense } from 'react'
import apiClient from '@/app/utils/apiClient';
import Loader from '@/app/components/Loader';
import ServiceList from './my_service_list';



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
