import React, { Suspense } from 'react';
import ProductDetails from './ProductDetails';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import Script from 'next/script';

const fetchproduct = async (product_id) => {
    try {
        let product = [];
        let image_url = ''
        const res = await apiClient.post("/getProduct", { command: "getProduct", product_id });

        if (res.data.status === "success") {
            product = res.data.response;

            await Promise.all(
                product?.images?.map(async (product) => {
                    if (product) {
                        try {
                            const fileKey = product
                            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                key: fileKey,
                            });
                            const img_url = res.data;
                            if (img_url) {
                                image_url = img_url;
                            }
                        } catch (error) {
                            console.error("Error getting signed URL for product:", error);
                        }
                    }
                }))
        } else {
            product = []
        }
        return {
            product,
            image_url
        };
    } catch (error) {
        console.error("Error fetching product data:", error);
        return [];
    }
};

export async function generateMetadata({ params }) {
    const { product_id } = await params;
    const response = await fetchproduct(product_id);

    if (!response || !response.product || response.product?.length === 0) {
        return {
            title: 'Error: Product not found',
            openGraph: {
                title: 'Error: Product not found',
                description: 'No Product data found.',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: `https://bmebharat.com`,
            },
            twitter: {
                title: 'Error: Product not found',
                description: 'No product data found.',
                images: {
                    url: 'https://bmebharat.com/logo_og(1200_630).png'
                },
                card: 'summary_large_image',
            },
        };
    }

    const { product, image_url } = response;
    const isVideo = image_url && (
        image_url.match(/\.(mp4|webm)(?=\?|$)/i) ||
        image_url.includes('youtube.com') ||
        image_url.includes('vimeo.com')
    );

    const postUrl = `https://bmebharat.com/product/${product?.company_id}${product?.product_id}`;


    if (isVideo) {
        return {
            title: `${product?.title} | ${product?.company_name}` || 'Product post',
            openGraph: {
                title: `${product?.title} | ${product?.company_name}` || 'Product post',
                description: product?.description || 'No description available.',
                videos: {
                    url: image_url || 'https://bmebharat.com/logo_og(1200_630).png'
                },
                url: postUrl,
            },
            twitter: {
                title: `${product?.title} | ${product?.company_name}` || 'Product post',
                description: product?.description || 'No description available.',
                player: image_url,
                card: 'player',
            },
        };
    }

    return {
        title: `${product?.title} | ${product?.company_name}` || 'Product post',
        openGraph: {
            images: {
                url: image_url || 'https://bmebharat.com/logo_og(1200_630).png'
            },
            title: `${product?.title} | ${product?.company_name}` || 'Product post',
            description: product?.description || 'No description available.',
            url: postUrl,
        },
        twitter: {
            images: {
                url: image_url || 'https://bmebharat.com/logo_og(1200_630).png'
            },
            title: `${product?.title} | ${product?.company_name}` || 'Product post',
            description: product?.description || 'No description available.',
            card: 'summary_large_image',
        },
    };
}

const ProductJsonLd = ({ product, image_url }) => {
    const jsonLd = {
        "@context": "https://schema.org/",
        "@type": "Product",
        name: product?.title,
        image: [image_url],
        description: product?.description,
        sku: product?.sku,
        brand: {
            "@type": "Brand",
            name: product?.company_name,
        },
        offers: {
            "@type": "Offer",
            url: `https://bmebharat.com/product/${product?.product_id}`,
            priceCurrency: product?.currency || 'INR',
            price: product?.price || '0',
            availability: product?.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition"
        }
    };

    return (
        <Script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            strategy="afterInteractive"
        />
    );
};

const Page = async ({ params }) => {
    const { product_id } = params;
    const { product, image_url } = await fetchproduct(product_id);

    return (
        <>
            <Suspense fallback={<Loader />}>
                <ProductDetails product={product} />
            </Suspense>
            <ProductJsonLd product={product} image_url={image_url} />
        </>
    );
};

export default Page;
