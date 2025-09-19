import React from 'react'
import CompanyForumList from './CompanyForumList';


export const metadata = {
    title: 'BME Bharat | All Forum Posts',
    openGraph: {
        title: 'All Forum Posts',
        url: `https://bmebharat.com/user-dashboard/forums/`,
    },
    twitter: {
        title: 'BME Bharat | All Forum Posts',
        url: `https://bmebharat.com/user-dashboard/forums/`,
        card: 'summary_large_image',
    },
};



const page = async () => {
    return (
        <CompanyForumList />
    )
}

export default page

export const dynamic = "force-dynamic";
