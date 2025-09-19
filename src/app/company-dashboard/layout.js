import NavbarCompany from "../components/Navbars/NavbarCompany";
import FooterCompany from "../components/Footers/FooterCompany";
import CompanyDashboardHelper from "./company-dashboard-components/company-dashboard-helper";
import ProtectedRoute from "../utils/ProtectedRoute";

import Link from "next/link";

export const metadata = {
  title: 'Company dashboard | BME Bharat',
  openGraph: {
    title: 'Company dashboard | BME Bharat',
    url: `https://bmebharat.com/company-dashboard/`,
  },
  twitter: {
    title: 'Company dashboard | BME Bharat',
    url: `https://bmebharat.com/company-dashboard/`,
    card: 'summary_large_image',
  },
};

export default function UserLayout({ children }) {
  return (
    <ProtectedRoute>
      <div >
      
        <NavbarCompany />
        <CompanyDashboardHelper />
       
        <main>{children}</main>
        <FooterCompany />

      </div>
    </ProtectedRoute>
  );
}
