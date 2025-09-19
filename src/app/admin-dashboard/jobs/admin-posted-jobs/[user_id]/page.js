import apiClient from "@/app/utils/apiClient";
import { toast } from "react-toastify";
import { Suspense } from "react";
import Loader from "@/app/components/Loader";
import AdminPostedJobList from "./AdminPostedJobList";

const fetchAdminJobPosts = async (userId) => {
    let AllJobs = []
    const jobImageUrls = {}
    try {
        const res = await apiClient.post('/getAllJobPosts', {
            command: "getAllJobPosts",
        });
        const jobsData = res.data.response
        
        const filteredJobsList = jobsData.filter((job) => job.posted_by === 'BME_ADMIN')

        AllJobs = filteredJobsList;
        const urlsObject = {};
        await Promise.all(filteredJobsList.map(async (job) => {
            if (job?.fileKey) {
                try {
                    const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                        key: job?.fileKey,
                    });
                    const img_url = await res.data;
                    if (img_url) {
                        urlsObject[job.post_id] = img_url;
                        jobImageUrls[job.post_id] = img_url;
                    }
                } catch (error) {
                    console.error('Error fetching image URL:', error);
                }
            }
        }));

        return {
            AllJobs,
            jobImageUrls
        }
    } catch (error) {
        console.error("Error fetching job posts");
        return {
            AllJobs: [],
            jobImageUrls: {}
        }
    }
};

async function page({ params }) {
    const { user_id } = await params;
    
    if (user_id) {
        const { AllJobs, jobImageUrls } = await fetchAdminJobPosts(user_id)

        return (
            <Suspense fallback={<><Loader /></>}>
                <AdminPostedJobList
                    jobs={AllJobs}
                    jobImageUrls={jobImageUrls}
                />
            </Suspense>
        )

    } else {
        return <div>User not found</div>;
    }
}

export default page

export const dynamic = "force-dynamic";
