import React from 'react'
import HelpCenterLocal from './HelpCenterLocal';

export const metadata = {
  title: 'Contact BME Bharat | Biomedical Engineering App India',
  description:
    'Get in touch with BME Bharat – India’s leading platform for biomedical engineers. Reach us for support, partnerships, or queries related to medical technology, jobs, or research.',
  keywords: [
    'contact BME Bharat',
    'BME Bharat contact',
    'BME Bharat support',
    'biomedical engineering contact India',
    'biomedical support India',
    'biomedical app help',
    'biomedical engineering platform contact',
    'medical technology contact India',
    'biomedical partnerships',
    'healthcare innovation India contact',
    'biomedical professionals support',
    'BME Bharat email',
    'BME Bharat phone number',
    'contact biomedical community',
    'biomedical startup India'
  ],
  metadataBase: new URL('https://bmebharat.com'),
  alternates: {
    canonical: 'https://bmebharat.com/help-center/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    title: 'Contact BME Bharat | Biomedical Engineering App India',
    description:
      'Connect with BME Bharat for queries, partnerships, or support related to biomedical engineering in India. We’re here to help students, researchers, and healthcare innovators.',
    siteName: 'BME Bharat',
    url: 'https://bmebharat.com/help-center/',
    images: [
      {
        url: 'https://bmebharat.com/logo_og(1200_630).png',
        width: 1200,
        height: 630,
        alt: 'Contact BME Bharat – Biomedical App India',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact BME Bharat | Biomedical Engineering App India',
    description:
      'Need help or want to connect? Contact BME Bharat – India’s top biomedical engineering platform for students, professionals, and healthcare partners.',
    images: [
      {
        url: 'https://bmebharat.com/logo_og(1200_630).png',
        width: 1200,
        height: 630,
        alt: 'Contact Page – BME Bharat',
      },
    ],
    url: 'https://bmebharat.com/help-center/',
  },
  other: {
    publisher: 'BME Bharat',
    language: 'en',
    'theme-color': '#ffffff',
  },
};


const page = () => {
  return (
    <div>
      <HelpCenterLocal />
    </div>
  )
}

export default page