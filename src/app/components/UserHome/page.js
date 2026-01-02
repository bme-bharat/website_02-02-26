import dynamic from 'next/dynamic';
import Client_UserHomeLoginPage from "./Client_UserHomeLoginPage";
import Banner01 from "../Banners/Banner01";
import Banner03 from "../Banners/Banner03";

import Client_UserHomeServicesSection from './Client_UserHomeServicesSection';
import { AccordianFAQ } from '../FAQ/AccordianFAQ';
import SectionSkeleton from '../SectionSkeleton';

// Dynamically import components with skeleton loaders
const Client_UserHomeProductsSection = dynamic(
  () => import("./Client_UserHomeProductsSection"),
  { loading: () => <SectionSkeleton title="Products" /> }
);

const Client_UserHomeCompaniesSection = dynamic(
  () => import("./Client_UserHomeCompaniesSection"),
  { loading: () => <SectionSkeleton title="Companies" /> }
);

const Client_UserHomeForumSection = dynamic(
  () => import("./Client_UserHomeForumSection"),
  { loading: () => <SectionSkeleton title="Forum" /> }
);

const Client_UserHomeJobSection = dynamic(
  () => import("./Client_UserHomeJobSection"),
  { loading: () => <SectionSkeleton title="Jobs" /> }
);

// Main component
const UserHome = () => {
  return (
    <div className="max-w-screen m-0">
      {/* Top Banner */}
      <Banner01 />

      {/* Hero / Login Section */}
      <Client_UserHomeLoginPage />

      {/* Lazy sections */}
      <Client_UserHomeProductsSection />
      <Client_UserHomeCompaniesSection />
      <Client_UserHomeForumSection />

      {/* Middle Banner */}
      <Banner03 />

      <Client_UserHomeJobSection />
      <Client_UserHomeServicesSection />

      {/* FAQ */}
      <AccordianFAQ />
    </div>
  );
};

export default UserHome;
