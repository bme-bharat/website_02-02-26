
import FooterAdmin from "../components/Footers/FooterAdmin";
import NavbarAdmin from "../components/Navbars/NavbarAdmin";
import ProtectedRoute from "../utils/ProtectedRoute";

export const metadata = {
  title: 'Admin dashboard | BME Bharat',
  openGraph: {
    title: 'Admin dashboard | BME Bharat',
    url: `https://bmebharat.com/admin-dashboard/`,
  },
  twitter: {
    title: 'Admin dashboard | BME Bharat',
    url: `https://bmebharat.com/admin-dashboard/`,
    card: 'summary_large_image',
  },
};

export default function UserLayout({ children }) {
  return (
    <ProtectedRoute>
      <div>
        <NavbarAdmin />
        <main>{children}</main>
              <FooterAdmin />

      </div>
    </ProtectedRoute>
  );
}
