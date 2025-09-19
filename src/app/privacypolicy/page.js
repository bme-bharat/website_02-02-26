import React from 'react'
import PrivacyPolicy from './PrivacyPolicy';

export const metadata = {
    title: 'BME Bharat | Privacy policy',
    openGraph: {
        title: 'BME Bharat | Privacy policy',
        url: `https://bmebharat.com/privacypolicy/`,
    },
    twitter: {
        title: 'BME Bharat | Privacy policy',
        url: `https://bmebharat.com/privacypolicy/`,
        card: 'summary_large_image',
    },
};

const page = () => {
    return (
        <PrivacyPolicy />
    )
}

export default page