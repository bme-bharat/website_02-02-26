import JobList from "@/app/components/Jobs/JobList";

export const metadata = {
    title: 'All Jobs',
    openGraph: {
        title: 'All Jobs',
        url: `https://bmebharat.com/admin-dashboard/jobs/`,
    },
    twitter: {
        title: 'All Jobs',
        url: `https://bmebharat.com/admin-dashboard/jobs/`,
        card: 'summary_large_image',
    },
};

const AdminJobList = async () => {
    return (
        <JobList />
    )
};

export default AdminJobList;

export const dynamic = "force-dynamic";

