
import React from 'react'
import UserHome from '../components/UserHome/page'

export const metadata = {
  title: 'User dashboard | BME Bharat',
  openGraph: {
    title: 'User dashboard | BME Bharat',
    url: `https://bmebharat.com/user-dashboard/`,
  },
  twitter: {
    title: 'User dashboard | BME Bharat',
    url: `https://bmebharat.com/user-dashboard/`,
    card: 'summary_large_image',
  },
};



const UserDashboard = () => {

  return (
    <>
    <UserHome />
    </>
  )
}

export default UserDashboard

export const dynamic = "force-dynamic";
