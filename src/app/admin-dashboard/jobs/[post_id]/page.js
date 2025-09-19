import React, { Suspense } from 'react'
import JobDetails from './JobDetails';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';

const fetchJob = async (post_id) => {
    let imageUrl = ''
    let AllCompanyjobs = []
    let job = []
    try {
        const response = await apiClient.post('/getAllJobPosts', {
            command: "getAllJobPosts",
        });
        const AllJobs = response.data.response
        AllCompanyjobs = AllJobs.sort((a, b) => {
            return new Date(b.job_post_created_on) - new Date(a.job_post_created_on);
        });
        const jobData = response.data.response.find(job => job.post_id === post_id);
        job = jobData
        const fileKey = jobData?.fileKey
        if (fileKey) {
            const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: fileKey,
            });
            if (response.status === 200) {
                imageUrl = response.data
            } else {
                imageUrl = ''
            }
        }
        return {
            job,
            AllCompanyjobs,
            imageUrl
        }

    } catch (error) {
        console.error('Error fetching jobs:', error);
        return {
            job: [],
            AllCompanyjobs : [],
            imageUrl: ''
        }
    }
};

const page = async ({params}) => {
    const {post_id} = await params
    const { job, AllCompanyjobs, imageUrl } = await fetchJob(post_id)
    return (
        <Suspense fallback={<><Loader /></>}>
            <JobDetails
                job={job}
                AllCompanyjobs={AllCompanyjobs}
                imageUrl={imageUrl}
            />
        </Suspense>
    )
}

export default page