import React, { Suspense } from 'react'
import apiClient from '@/app/utils/apiClient';
import Loader from '@/app/components/Loader';
import MyProductList from './my_product_list';

const fetchproducts = async (company_id) => {
  let products = []
  let productsImageUrls = {}
  let lastEvaluatedKey = ''
  try {
    const res = await apiClient.post("/getProductsByCompanyId", {
      command: "getProductsByCompanyId",
      company_id: company_id,
      limit: 40

    });

    const productData = res.data.response || [];
    const sortedproducts = productData.sort((a, b) => {
      return new Date(b.created_at) - new Date(a.created_at);
    });
    products = productData
    lastEvaluatedKey = res.data?.lastEvaluatedKey ? res.data?.lastEvaluatedKey : null
    const urlsObject = {};

    await Promise.all(
      productData.map(async (product) => {
        if (product.images[0]) {
          try {
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: product.images[0],
              }
            );
            const img_url = await res.data;
            if (img_url) {
              urlsObject[product.product_id] = img_url;
              productsImageUrls[product.product_id] = img_url
            }
          } catch (error) {
            console.error("Error fetching image URL:", error);
          }
        }
      })
    );
    return {
      products,
      productsImageUrls,
      lastEvaluatedKey
    }
  } catch (error) {
    console.error("Error fetching products:", error);
    return {
      products: [],
      productsImageUrls: '',
      lastEvaluatedKey: ''
    }
  }
};

export const metadata = {
  title: 'All products',
  openGraph: {
    title: 'All products',
    url: `https://bmebharat.com/user-dashboard/product/`,
  },
  twitter: {
    title: 'All products',
    url: `https://bmebharat.com/user-dashboard/product/`,
    card: 'summary_large_image',
  },
};



const page = async () => {



  return (
      <MyProductList/>
  )
}

export default page

export const dynamic = "force-dynamic";
