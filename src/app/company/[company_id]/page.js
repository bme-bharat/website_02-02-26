
import React from 'react'
import CompanyDetails from './CompanyDetails';
import apiClient from '@/app/utils/apiClient';

const fetchCompany = async (company_id) => {
    let imageUrl = ''
    try {
        const response = await apiClient.post("/getCompanyDetails", {
            command: "getCompanyDetails",
            company_id: company_id,
        });
        let companyData = []
        if (response.data.status === "success") {
            companyData = response.data.status_message || [];
        }
        const fileKey = companyData?.fileKey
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
            companyData,
            imageUrl
        }

    } catch (error) {
        console.error('Error fetching companys:', error);
        return {
            companyData: [],
            imageUrl: ''
        }
    }
};

export async function generateMetadata({ params }) {
    const { company_id } = await params;
    const response = await fetchCompany(company_id);

    if (!response || !response.companyData) {
        return {
            title: 'Error: Company not found',
            openGraph: {
                title: 'Error: Company not found',
                description: 'This company has been deleted..',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: `https://bmebharat.com/company/${company_id}`,
            },
            twitter: {
                title: 'Error: Company not found',
                description: 'This company has been deleted.',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: `https://bmebharat.com/companys/${company_id}`,
                card: 'summary_large_image',
            },
        };
    }

    const { companyData, imageUrl } = response;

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
        title: `${companyData?.company_name} | ${companyData?.company_name}` || 'Company post',
        openGraph: {
            title: `${companyData?.company_name} | ${companyData?.company_name}` || 'Company post',
            description: companyData?.company_description || 'No company description available.',
            images: [
                {
                    url: finalImageUrl,
                    width: 1200,
                    height: 630,
                    alt: companyData?.company_name || 'Company post',
                }
            ],
            url: `https://bmebharat.com/companys/post/${company_id}`,
        },
        twitter: {
            title: `${companyData?.company_name} | ${companyData?.company_name}` || 'Company post',
            description: companyData?.company_description || 'No company description available.',
            images: [
                {
                    url: finalImageUrl,
                    width: 1200,
                    height: 630,
                    alt: companyData?.company_name || 'Company post',
                }
            ],
            url: `https://bmebharat.com/company/${company_id}`,
            card: 'summary_large_image',
        },
    };
}

const page = async ({ params }) => {
    const { company_id } = await params
    return (
        <CompanyDetails
            company_id={company_id}
        />
    )
}

export default page