import React from 'react'
import Cancellation from './Cancellation';

export const metadata = {
    title: 'BME Bharat | Cancellation policy',
    openGraph: {
        title: 'BME Bharat | Cancellation policy',
        url: `https://bmebharat.com/cancellation/`,
    },
    twitter: {
        title: 'BME Bharat | Cancellation policy',
        url: `https://bmebharat.com/cancellation/`,
        card: 'summary_large_image',
    },
};

const page = () => {
    return (
        <Cancellation />
    )
}

export default page