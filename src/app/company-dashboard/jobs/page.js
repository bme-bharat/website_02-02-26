
import JobList from "@/app/components/Jobs/JobList";

export const metadata = {
    title: 'Jobs | BME Bharat',
    openGraph: {
        title: 'Jobs | BME Bharat',
        url: `https://bmebharat.com/user-dashboard/jobs/`,
    },
    twitter: {
        title: 'Jobs | BME Bharat',
        url: `https://bmebharat.com/user-dashboard/jobs/`,
        card: 'summary_large_image',
    },
};


const CompanyJobList = async () => {

    return (
        <JobList />
    )
};

export default CompanyJobList;

// export const dynamic = "force-dynamic";
// export const fetchCache = "force-no-store";


