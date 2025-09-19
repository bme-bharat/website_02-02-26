import dynamic from 'next/dynamic';
import Client_UserHomeLoginPage from "./Client_UserHomeLoginPage";
import Banner01 from "../Banners/Banner01";
import Banner03 from "../Banners/Banner03";
import ScrollRestoration from '../ScrollRestoration';
import Client_UserHomeServicesSection from './Client_UserHomeServicesSection';
import { AccordianFAQ } from '../FAQ/AccordianFAQ';

// Dynamically import components with loading states
const Client_UserHomeProductsSection = dynamic(
  () => import("./Client_UserHomeProductsSection"),
  { loading: () => <p>Loading Products Section...</p> }
);

const Client_UserHomeCompaniesSection = dynamic(
  () => import("./Client_UserHomeCompaniesSection"),
  { loading: () => <p>Loading Companies Section...</p> }
);

const Client_UserHomeForumSection = dynamic(
  () => import("./Client_UserHomeForumSection"),
  { loading: () => <p>Loading Forum Section...</p> }
);

const Client_UserHomeJobSection = dynamic(
  () => import("./Client_UserHomeJobSection"),
  { loading: () => <p>Loading Job Section...</p> }
);

// Main component
const UserHome = async () => {
  return (
    <div className="max-w-screen m-0">

      {/* <ScrollRestoration /> */}
      <Banner01 />

      <Client_UserHomeLoginPage />


      <hr style={{ border: '2px solid #ccc', height: '1px' }} />


      <Client_UserHomeProductsSection />
    

      <Client_UserHomeCompaniesSection />

      <Client_UserHomeForumSection />

      <Banner03 />

      <Client_UserHomeJobSection />

      <Client_UserHomeServicesSection />
    <AccordianFAQ/>
      

    </div>
  );
};

export default UserHome;