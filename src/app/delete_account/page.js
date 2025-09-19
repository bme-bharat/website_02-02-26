import React from 'react'
import DeleteAccountGlobal from './DeleteAccountGlobal'

export const metadata = {
    title: 'BME Bharat | Delete Account',
    openGraph: {
        title: 'BME Bharat | Delete Account',
        url: `https://bmebharat.com/delete_account/`,
    },
    twitter: {
        title: 'BME Bharat | Delete Account',
        url: `https://bmebharat.com/delete_account/`,
        card: 'summary_large_image',
    },
};

const page = () => {
    return (
        <DeleteAccountGlobal />
    )
}

export default page