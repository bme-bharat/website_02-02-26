'use client';

import dynamic from 'next/dynamic';
import LazySection from './LazySection';
import Client_UserHomeLoginPage from './UserHomeLoginPage/Client_UserHomeLoginPage';

// 🔥 Lazy loaded sections (chunks)
const Client_UserHomeProductsSection = dynamic(
  () => import("./UserHomeLoginPage/Client_UserHomeProductsSection"),
  { ssr: false }
);

const Client_UserHomeCompaniesSection = dynamic(
  () => import("./UserHomeLoginPage/Client_UserHomeCompaniesSection"),
  { ssr: false }
);

const Client_UserHomeForumSection = dynamic(
  () => import("./UserHomeLoginPage/Client_UserHomeForumSection"),
  { ssr: false }
);

const Client_UserHomeJobSection = dynamic(
  () => import("./UserHomeLoginPage/Client_UserHomeJobSection"),
  { ssr: false }
);

const Client_UserHomeServicesSection = dynamic(
  () => import("./UserHomeLoginPage/Client_UserHomeServicesSection"),
  { ssr: false }
);

export default function UserHomeClient() {
  return (
    <>
      {/* Login block loads immediately */}
      <Client_UserHomeLoginPage />

      {/* 👇 Loads only when scrolled */}

        <Client_UserHomeProductsSection />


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
