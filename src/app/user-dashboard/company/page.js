import CompanyList from "@/app/components/Company/CompanyList";

export const metadata = {
  title: 'Companies | BME Bharat',
  openGraph: {
    title: 'Companies | BME Bharat',
    url: `https://bmebharat.com/user-dashboard/company/`,
  },
  twitter: {
    title: 'Companies | BME Bharat',
    url: `https://bmebharat.com/user-dashboard/company/`,
    card: 'summary_large_image',
  },
};


const page = async () => {

  return (
    <CompanyList />
  )
}

export default page

export const dynamic = "force-dynamic";
