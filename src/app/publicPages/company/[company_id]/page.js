import NavbarHome from "@/app/components/Navbars/NavbarHome";
import CompanyDetailsDup from "./CompanyDetailsDup";

export async function generateMetadata({ params }) {
  const { company_id } = params;

  return {
    alternates: {
      canonical: `https://bmebharat.com/publicPages/company/${company_id}/`,
    },
  };
}

const companySection = () => {
  return (
    <>
      <NavbarHome />
      <CompanyDetailsDup />
    </>
  );
};

export default companySection;
