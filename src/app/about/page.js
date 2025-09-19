import React from 'react';
import AboutGlobal from './AboutGlobal';

export const metadata = {
  title: 'Biomedical Engineering in India | About BME Bharat',
  description:
    'Learn about biomedical engineering in India with BME Bharat – a platform built for students, professionals, and researchers. Discover jobs, research updates, and medical technology.',
  keywords: [
    'biomedical engineering',
    'biomedical engineering in India',
    'what is biomedical engineering',
    'biomedical engineering students',
    'biomedical engineering careers',
    'BME Bharat',
    'biomedical research India',
    'biomedical engineering app',
    'biomedical professionals',
    'medical equipment marketplace India',
    'healthcare innovation India',
    'biomedical engineering jobs',
    'biomedical community platform',
    'biomedical app India'
  ],
  metadataBase: new URL('https://bmebharat.com'),
  alternates: {
    canonical: 'https://bmebharat.com/about/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    title: 'Biomedical Engineering in India | BME Bharat',
    description:
      'Explore biomedical engineering opportunities, education, and innovation with BME Bharat – the go-to app for biomedical professionals in India.',
    siteName: 'BME Bharat',
    url: 'https://bmebharat.com/about/',
    images: [
      {
        url: 'https://bmebharat.com/logo_og(1200_630).png',
        width: 1200,
        height: 630,
        alt: 'BME Bharat About Page – Biomedical Engineering App India',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Biomedical Engineering in India | About BME Bharat',
    description:
      'India’s leading biomedical engineering app for students, professionals, researchers, and equipment buyers.',
    images: [
      {
        url: 'https://bmebharat.com/logo_og(1200_630).png',
        width: 1200,
        height: 630,
        alt: 'About BME Bharat – Biomedical App India',
      },
    ],
    url: 'https://bmebharat.com/about/',
  },
  other: {
    publisher: 'BME Bharat',
    language: 'en',
    'theme-color': '#ffffff',
  },
};

const page = () => {
  return <AboutGlobal />;
};

export default page;
