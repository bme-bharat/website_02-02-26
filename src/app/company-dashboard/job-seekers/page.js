
import CompanyJobSeekers from '@/app/components/JobSeekers/JobSeekersList';
import React from 'react'

const page = async () => {
  return (
    <CompanyJobSeekers />
  )
}

export default page

export const dynamic = "force-dynamic";
