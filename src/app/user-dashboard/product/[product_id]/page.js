import React, { Suspense } from 'react';
import ProductDetails from './ProductDetails';

export async function generateMetadata() {
  return {
    title: 'BME Bharat | Product Post',
  };
}

const Page = async () => {

  return (
      <ProductDetails />
  );
};

export default Page;