export const dynamic = "force-dynamic";

import React from 'react'
import UserHome from '../components/UserHome/page'

export const metadata = {
  title: 'Company dashboard | BME Bharat',
  openGraph: {
    title: 'Company dashboard | BME Bharat',
    url: `https://bmebharat.com/company-dashboard/`,
  },
  twitter: {
    title: 'Company dashboard | BME Bharat',
    url: `https://bmebharat.com/company-dashboard/`,
    card: 'summary_large_image',
  },
};

const CompanyDashboard = () => {
  return (
    <><UserHome /></>
  )
}

export default CompanyDashboard
