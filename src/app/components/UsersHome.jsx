'use client';

import dynamic from 'next/dynamic';
import LazySection from './LazySection';
import Client_UserHomeLoginPage from './UserHome/Client_UserHomeLoginPage';

// 🔥 Lazy loaded sections (chunks)
const Client_UserHomeProductsSection = dynamic(
  () => import("./UserHome/Client_UserHomeProductsSection"),
  { ssr: false }
);

const Client_UserHomeCompaniesSection = dynamic(
  () => import("./UserHome/Client_UserHomeCompaniesSection"),
  { ssr: false }
);

const Client_UserHomeForumSection = dynamic(
  () => import("./UserHome/Client_UserHomeForumSection"),
  { ssr: false }
);

const Client_UserHomeJobSection = dynamic(
  () => import("./UserHome/Client_UserHomeJobSection"),
  { ssr: false }
);

const Client_UserHomeServicesSection = dynamic(
  () => import("./UserHome/Client_UserHomeServicesSection"),
  { ssr: false }
);

export default function UserHome() {
  return (
    <>
      {/* Login block loads immediately */}
      <Client_UserHomeLoginPage />

      
        <Client_UserHomeProductsSection />
        {/* 👇 Loads only when scrolled */}
      <LazySection>
        <Client_UserHomeCompaniesSection />
      </LazySection>

      <LazySection>
        <Client_UserHomeForumSection />
      </LazySection>

      <LazySection>
        <Client_UserHomeJobSection />
      </LazySection>

      <LazySection>
        <Client_UserHomeServicesSection />
      </LazySection>
    </>
  );
}
