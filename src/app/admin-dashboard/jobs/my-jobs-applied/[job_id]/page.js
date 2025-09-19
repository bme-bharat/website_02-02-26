import apiClient from "@/app/utils/apiClient";
import { Suspense } from "react";
import Loader from "@/app/components/Loader";
import CompanyJobsAppliedList from "./CompanyJobsAppliedList";

const fetchCompanyJobPosts = async (post_id) => {
    let Job = {}
    try {
        const response = await apiClient.post(
            "/getJobPost",
            {
                command: "getJobPost",
                post_id: post_id,
            }
        );
        if (response.data.status === "success") {
            Job = response.data.response[0] || []
        } else {
            console.error(response.data.errorMessage);
        }
        return {
            Job
        }
    } catch (error) {
        console.error("Error fetching job posts");
        return {
            Job: {}
        }
    }
};


async function page({ params }) {
    const { job_id } = await params;
    if (job_id) {
        const { Job } = await fetchCompanyJobPosts(job_id)

        return (
            <Suspense fallback={<><Loader /></>}>
                <CompanyJobsAppliedList
                    post={Job}
                />
            </Suspense>
        )

    } else {
        return <div>User not found</div>;
    }
}

export default page