import React from 'react'
import ProfileType from './ProfileType';

export const metadata = {
    title: 'BME Bharat | Sign up',
    openGraph: {
        title: 'BME Bharat | Sign up',
        url: `https://bmebharat.com/profile-type/`,
    },
    twitter: {
        title: 'BME Bharat | Sign up',
        url: `https://bmebharat.com/profile-type/`,
        card: 'summary_large_image',
    },
};

const page = () => {
    return (
        <ProfileType />
    )
}

export default page