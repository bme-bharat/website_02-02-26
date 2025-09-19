import React from 'react'
import Refunds from './Refunds';

export const metadata = {
    title: 'BME Bharat | Terms and conditions',
    openGraph: {
        title: 'BME Bharat | Terms and conditions',
        url: `https://bmebharat.com/termsandconditions/`,
    },
    twitter: {
        title: 'BME Bharat | Terms and conditions',
        url: `https://bmebharat.com/termsandconditions/`,
        card: 'summary_large_image',
    },
};

const page = () => {
    return (
        <Refunds />
    )
}

export default page