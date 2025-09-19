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

export async function generateMetadata({ params }) {
    const { post_id } = await params;
    const response = await fetchJob(post_id);

    if (!response || !response.job || response.job.length === 0) {
        return {
            title: 'Error: Job not found',
            openGraph: {
                title: 'Error: Job not found',
                description: 'No Job data found.',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: `https://bmebharat.com/user-dashboard/jobs/post/${post_id}`,
            },
            twitter: {
                title: 'Error: Job not found',
                description: 'No Job data found.',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: `https://bmebharat.com/user-dashboard/jobs/post/${post_id}`,
                card: 'summary_large_image',
            },
        };
    }

    const { job, imageUrl } = response;
    const isVideo = imageUrl && (
        imageUrl.match(/\.(mp4|webm)(?=\?|$)/i) ||
        imageUrl.includes('youtube.com') ||
        imageUrl.includes('vimeo.com')
    );

    if (isVideo) {
        return {
            title: `${job?.job_title} | ${job?.company_name}` || 'Job post',
            openGraph: {
                title: `${job?.job_title} | ${job?.company_name}` || 'Job post',
                description: job?.job_description || 'No job description available.',
                videos: {
                    url: imageUrl || 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: `https://bmebharat.com/user-dashboard/jobs/post/${post_id}`,
            },
            twitter: {
                title: `${job?.job_title} | ${job?.company_name}` || 'Job post',
                description: job?.job_description || 'No job description available.',
                player: imageUrl,
                url: `https://bmebharat.com/user-dashboard/jobs/post/${post_id}`,

                card: 'player',
            },
        };
    }

    return {
        title: `${job?.job_title} | ${job?.company_name}` || 'Job post',
        openGraph: {
            title: `${job?.job_title} | ${job?.company_name}` || 'Job post',
            description: job?.job_description || 'No job description available.',
            images: {
                url: imageUrl || 'https://bmebharat.com/logo_og(1200_630).png'
            },
            url: `https://bmebharat.com/user-dashboard/jobs/post/${post_id}`,
        },
        twitter: {
            title: `${job?.job_title} | ${job?.company_name}` || 'Job post',
            description: job?.job_description || 'No job description available.',
            images: {
                url: imageUrl || 'https://bmebharat.com/logo_og(1200_630).png'
            },
            url: `https://bmebharat.com/user-dashboard/jobs/post/${post_id}`,
            card: 'summary_large_image',
        },
    };
}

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