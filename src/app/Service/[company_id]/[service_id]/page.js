// src/app/service/[company_id]/[service_id]/page.jsx
import React, { Suspense } from 'react';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import ServiceDetails from './ServiceDetails';
import Script from 'next/script';

// --- Fetch service data ---
const fetchService = async (service_id) => {
  try {
    let service = [];
    let image_url = '';

    const res = await apiClient.post("/getService", { command: "getService", service_id });

    if (res.data.status === "success") {
      service = res.data.response;

      if (service?.images?.length) {
        try {
          const fileKey = service.images[0];
          const imgRes = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: fileKey,
          });
          image_url = imgRes.data || '';
        } catch (err) {
          console.error("Error fetching signed URL:", err);
        }
      }
    } else {
      service = [];
    }

    return { service, image_url };
  } catch (err) {
    console.error("Error fetching service:", err);
    return { service: [], image_url: '' };
  }
};

// --- Metadata generation for SEO (Server-side only) ---
export async function generateMetadata({ params }) {
  const { company_id, service_id } = params;
  const { service, image_url } = await fetchService(service_id);

  const defaultImage = 'https://bmebharat.com/logo_og(1200_630).png';
  if (!service || service.length === 0) {
    return {
      title: 'Service not found',
      openGraph: {
        title: 'Service not found',
        description: 'No service data found.',
        images: [{ url: defaultImage, width: 1200, height: 630 }],
        url: 'https://bmebharat.com',
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Service not found',
        description: 'No service data found.',
        images: [defaultImage],
      },
    };
  }

  const postUrl = `https://bmebharat.com/service/${company_id}/${service_id}`;

  return {
    title: `${service.title} | ${service.company_name}`,
    description: service.description || 'No description available.',
    openGraph: {
      title: `${service.title} | ${service.company_name}`,
      description: service.description || 'No description available.',
      images: [{ url: image_url || defaultImage, width: 1200, height: 630 }],
      url: postUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${service.title} | ${service.company_name}`,
      description: service.description || 'No description available.',
      images: [image_url || defaultImage],
    },
  };
}

// --- JSON-LD component ---
const ServiceJsonLd = ({ service, image_url, company_id, service_id }) => {
  if (!service) return null;

  const postUrl = `https://bmebharat.com/service/${company_id}/${service_id}`;
  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Service",
    "name": service.title,
    "description": service.description || 'No description available.',
    "provider": {
      "@type": "Organization",
      "name": service.company_name
    },
    "image": image_url || 'https://bmebharat.com/logo_og(1200_630).png',
    "url": postUrl
  };

  return (
    <Script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      strategy="afterInteractive"
    />
  );
};

// --- Main Service Page (Server Component) ---
const Page = async ({ params }) => {
  const { company_id, service_id } = params;
  const { service, image_url } = await fetchService(service_id);

  if (!service || service.length === 0) return <div className="text-center py-10">Service not found.</div>;

  return (
    <>
      <Suspense fallback={<Loader />}>
        <ServiceDetails service={service} />
      </Suspense>
      <ServiceJsonLd service={service} image_url={image_url} company_id={company_id} service_id={service_id} />
    </>
  );
};

export default Page;
