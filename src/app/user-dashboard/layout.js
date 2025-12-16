import FooterUser from "../components/Footers/FooterUser";
import NavbarUser from "../components/Navbars/NavbarUser";
import ProtectedRoute from "../utils/ProtectedRoute";
import UserDashboardHelper from "./user-dashboard-components/user-dashboard-helper";

export const metadata = {
  title: 'User dashboard | BME Bharat',
  openGraph: {
    title: 'User dashboard | BME Bharat',
    url: `https://bmebharat.com/user-dashboard/`,
  },
  twitter: {
    title: 'User dashboard | BME Bharat',
    url: `https://bmebharat.com/user-dashboard/`,
    card: 'summary_large_image',
  },
};

export default function UserLayout({ children }) {
  return (
    <ProtectedRoute>
      <div >
  
        <NavbarUser />
        <UserDashboardHelper />
 
    <main className="w-full px-0" >{children}</main>
        

        <FooterUser   />
      </div>
    </ProtectedRoute>
  );
}