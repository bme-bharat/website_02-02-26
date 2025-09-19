import React, { Suspense } from 'react';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import ServiceDetails from './ServiceDetails';

const fetchservice = async (service_id) => {
    try {
        let service = [];
        let image_url = ''
        const res = await apiClient.post("/getService", { command: "getService", service_id });

        if (res.data.status === "success") {
            service = res.data.response;

            await Promise.all(
                service?.images?.map(async (service) => {
                    if (service) {
                        try {
                            const fileKey = service
                            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                key: fileKey,
                            });
                            const img_url = res.data;
                            if (img_url) {
                                image_url = img_url;
                            }
                        } catch (error) {
                            console.error("Error getting signed URL for service:", error);
                        }
                    }
                }))
        } else {
            service = []
        }
        return {
            service,
            image_url
        };
    } catch (error) {
        console.error("Error fetching service data:", error);
        return [];
    }
};

export async function generateMetadata({ params }) {
    const { service_id } = await params;
    const response = await fetchservice(service_id);

    if (!response || !response.service || response.service?.length === 0) {
        return {
            title: 'Error: Service not found',
            openGraph: {
                title: 'Error: Service not found',
                description: 'No Service data found.',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: `https://bmebharat.com`,
            },
            twitter: {
                title: 'Error: Service not found',
                description: 'No service data found.',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                card: 'summary_large_image',
            },
        };
    }
    const { service, image_url } = response;

    const isVideo = image_url && (
        image_url.match(/\.(mp4|webm)(?=\?|$)/i) ||
        image_url.includes('youtube.com') ||
        image_url.includes('vimeo.com')
    );

    //   let postUrl
    //   if (service.isTrending === "yes") {
    //     postUrl = `https://bmebharat.com/trending/comment/${service.Service_id}`;
    //   } else {
    //     postUrl = `https://bmebharat.com/latest/comment/${service.Service_id}`;
    //   }

    const postUrl = `https://bmebharat.com/service/${service?.service_id}`;


    if (isVideo) {
        return {
            title: `${service?.title} | ${service?.company_name}` || 'Service post',
            openGraph: {
                title: `${service?.title} | ${service?.company_name}` || 'Service post',
                description: service?.description || 'No description available.',
                videos: {
                    url: image_url || 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: postUrl,
            },
            twitter: {
                title: `${service?.title} | ${service?.company_name}` || 'Service post',
                description: service?.description || 'No description available.',
                player: image_url,
                card: 'player',
            },
        };
    }

    return {
        title: `${service?.title} | ${service?.company_name}` || 'Service post',
        openGraph: {
            images: {
                url: image_url || 'https://bmebharat.com/logo_og(1200_630).png'
            },
            title: `${service?.title} | ${service?.company_name}` || 'Service post',
            description: service?.description || 'No description available.',
            url: postUrl,
        },
        twitter: {
            images: {
                url: image_url || 'https://bmebharat.com/logo_og(1200_630).png'
            },
            title: `${service?.title} | ${service?.company_name}` || 'Service post',
            description: service?.description || 'No description available.',
            card: 'summary_large_image',
        },
    };
}

const Page = async ({ params }) => {
    const { service_id } = await params;
    const { service } = await fetchservice(service_id);

    return (
        <Suspense fallback={<Loader />}>
            <ServiceDetails service={service} />
        </Suspense>
    );
};

export default Page;