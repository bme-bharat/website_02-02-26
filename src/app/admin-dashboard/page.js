import React from 'react'
import UserHome from '../components/UserHome/page'

export const metadata = {
  title: 'Admin dashboard | BME Bharat',
  openGraph: {
    title: 'Admin dashboard | BME Bharat',
    url: `https://bmebharat.com/admin-dashboard/`,
  },
  twitter: {
    title: 'Admin dashboard | BME Bharat',
    url: `https://bmebharat.com/admin-dashboard/`,
    card: 'summary_large_image',
  },
};


const AdminDashboard = () => {
  return (
    <UserHome />
  )
}

export default AdminDashboard

export const dynamic = "force-dynamic";
