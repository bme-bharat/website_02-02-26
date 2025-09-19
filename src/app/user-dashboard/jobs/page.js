
import JobList from "@/app/components/Jobs/JobList";

export const metadata = {
    title: 'All Jobs',
    openGraph: {
        title: 'All Jobs',
        url: `https://bmebharat.com/user-dashboard/jobs/`,
    },
    twitter: {
        title: 'All Jobs',
        url: `https://bmebharat.com/user-dashboard/jobs/`,
        card: 'summary_large_image',
    },
};

const UserJobList = async () => {
    return (
        <JobList />
    )
};

export default UserJobList;

export const dynamic = "force-dynamic";

