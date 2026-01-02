import React from 'react';
import BlogList from '@/app/components/Blog/BlogList';

export const metadata = {
  title: 'Biomedical Engineering Blogs | Latest Articles & Insights – BME Bharat',
  description:
    'Explore the latest articles, guides, and insights on biomedical engineering in India. Stay updated with careers, equipment, research, and innovation through BME Bharat blogs.',
  keywords: [
    'biomedical engineering',
    'biomedical engineering blogs',
    'biomedical engineering articles',
    'biomedical engineering India',
    'biomedical engineering careers',
    'biomedical research',
    'medical technology blog',
    'biomedical innovation',
    'BME Bharat blog',
  ],
  metadataBase: new URL('https://bmebharat.com'),
  alternates: {
    canonical: 'https://bmebharat.com/blog/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Biomedical Engineering Blogs | Latest Articles & Insights – BME Bharat',
    description:
      'Stay updated with the latest in biomedical engineering through BME Bharat’s blog. Find career advice, equipment guides, research updates, and more.',
    url: 'https://bmebharat.com/blog',
    images: [
      {
        url: 'https://bmebharat.com/logo_og(1200_630).png',
        width: 1200,
        height: 630,
        alt: 'BME Bharat Biomedical Engineering Blog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Biomedical Engineering Blogs | BME Bharat',
    description:
      'Discover expert articles and updates about biomedical engineering careers, technology, and innovation on BME Bharat’s blog.',
    images: [
      {
        url: 'https://bmebharat.com/logo_og(1200_630).png',
        width: 1200,
        height: 630,
        alt: 'Biomedical Engineering Blogs on BME Bharat',
      },
    ],
  },
  other: {
    publisher: 'BME Bharat',
    language: 'en',
    'theme-color': '#ffffff',
  },
};

const page = () => {
  return <BlogList />;
};

export default page;
