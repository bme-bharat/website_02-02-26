import ResourceList from '@/app/components/Resource/ResourceList';
import React from 'react'

export const metadata = {
    title: 'BME Bharat | All Forum Posts',
    openGraph: {
        title: 'All Forum Posts',
        url: `https://bmebharat.com/user-dashboard/resources/`,
    },
    twitter: {
        title: 'BME Bharat | All Forum Posts',
        url: `https://bmebharat.com/user-dashboard/resources/`,
        card: 'summary_large_image',
    },
};



const page = async () => {
    return (
        <ResourceList />
    )
}

export default page

export const dynamic = "force-dynamic";
