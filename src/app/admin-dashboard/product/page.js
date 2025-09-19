import ProductList from '@/app/components/Product/ProductList';
import React from 'react'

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
      <ProductList/>
  )
}

export default page

export const dynamic = "force-dynamic";
