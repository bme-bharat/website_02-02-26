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
            AllCompanyjobs: [],
            imageUrl: ''
        }
    }
};

export async function generateMetadata({ params }) {
    const { post_id } = await params;
    const response = await fetchJob(post_id);

    if (!response || !response.job || response.job.length === 0) {
        return {
            title: 'Error: Job not found',
            openGraph: {
                title: 'Error: Job not found',
                description: 'This job post has been removed by the company.',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: `https://bmebharat.com/jobs/post/${post_id}`,
            },
            twitter: {
                title: 'Error: Job not found',
                description: 'This job post has been removed by the company.',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: `https://bmebharat.com/jobs/post/${post_id}`,
                card: 'summary_large_image',
            },
        };
    }

    const { job, imageUrl } = response;

    let finalImageUrl = imageUrl || 'https://bmebharat.com/logo_og(1200_630).png';

    try {
        const imgResponse = await fetch(finalImageUrl, { method: 'HEAD' });
        if (!imgResponse.ok) {
            finalImageUrl = 'https://bmebharat.com/logo_og(1200_630).png';
        }
    } catch (error) {
        finalImageUrl = 'https://bmebharat.com/logo_og(1200_630).png';
    }

    return {
        title: `${job?.job_title} | ${job?.company_name}` || 'Job post',
        openGraph: {
            title: `${job?.job_title} | ${job?.company_name}` || 'Job post',
            description: job?.job_description || 'No job description available.',
            images: [
                {
                    url: finalImageUrl,
                    width: 1200,
                    height: 630,
                    alt: job?.job_title || 'Job post',
                }
            ],
            url: `https://bmebharat.com/jobs/post/${post_id}`,
        },
        twitter: {
            title: `${job?.job_title} | ${job?.company_name}` || 'Job post',
            description: job?.job_description || 'No job description available.',
            images: [
                {
                    url: finalImageUrl,
                    width: 1200,
                    height: 630,
                    alt: job?.job_title || 'Job post',
                }
            ],
            url: `https://bmebharat.com/jobs/post/${post_id}`,
            card: 'summary_large_image',
        },
    };
}

const page = async ({ params }) => {
    const { post_id } = await params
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