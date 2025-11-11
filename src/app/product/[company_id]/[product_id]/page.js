// src/app/product/[company_id]/[product_id]/page.jsx
import React, { Suspense } from "react";
import ProductDetails from "./ProductDetails";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import Script from "next/script";

// --- Fetch product with signed image URLs ---
const fetchProduct = async (product_id) => {
  try {
    const res = await apiClient.post("/getProduct", { 
      command: "getProduct", 
      product_id 
    });
    
    if (res.data.status !== "success") return null;

    const product = res.data.response;

    // Get signed URLs for all images
    const imageUrls = await Promise.all(
      (product.images || []).map(async (key) => {
        try {
          const res = await apiClient.post(
            process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
            { 
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND, 
              key 
            }
          );
          return res.data || key;
        } catch (error) {
          console.error("Error fetching image URL:", error);
          return key;
        }
      })
    );

    return { product, imageUrls };
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
};

// --- Enhanced Metadata for Google Shopping ---
// --- Enhanced Metadata for Google Shopping ---
export async function generateMetadata({ params }) {
  const { company_id, product_id } = params;
  const data = await fetchProduct(product_id);

  const defaultImage = "https://bmebharat.com/logo_og(1200_630).png";

  if (!data?.product) {
    return {
      title: "Product Not Found - BME Bharat",
      description: "This product is currently unavailable.",
      robots: "noindex, nofollow",
      openGraph: {
        title: "Product Not Found - BME Bharat",
        description: "This product is currently unavailable.",
        images: [{ url: defaultImage, width: 1200, height: 630 }],
        url: `https://bmebharat.com`,
        type: 'website', // ✅ Fixed: Use 'website' instead of 'product'
      },
      twitter: {
        card: "summary_large_image",
        title: "Product Not Found - BME Bharat",
        description: "This product is currently unavailable.",
        images: [defaultImage],
      },
    };
  }

  const { product, imageUrls } = data;
  const postUrl = `https://bmebharat.com/product/${company_id}/${product_id}`;

  const imagesForMeta = imageUrls.length
    ? imageUrls.map((url) => ({ 
        url, 
        width: 1200, 
        height: 630,
        alt: product.title 
      }))
    : [{ 
        url: defaultImage, 
        width: 1200, 
        height: 630,
        alt: "BME Bharat" 
      }];

  // Shopping-optimized description
  const description = `${product.title} from ${product.company_name}. ${product.description || 'High-quality product available for immediate purchase.'} Buy now for just ₹${product.price || "N/A"}. Free shipping across India. Secure payment options.`;

  return {
    title: `Buy ${product.title} Online | ₹${product.price} | ${product.company_name} - BME Bharat`,
    description,
    keywords: [
      `buy ${product.title}`,
      `${product.title} price`,
      `${product.title} online shopping`,
      `${product.company_name} products`,
      product.category,
      "online shopping India"
    ].filter(Boolean).join(", "),
    metadataBase: new URL('https://bmebharat.com'),
    alternates: {
      canonical: postUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      title: `Buy ${product.title} | ₹${product.price}`,
      description: description.substring(0, 200),
      images: imagesForMeta,
      url: postUrl,
      type: 'website', // ✅ FIXED: Changed from 'product' to 'website'
      siteName: 'BME Bharat',
      locale: 'en_IN',
      // ❌ REMOVED: OpenGraph doesn't support price/availability directly
      // Use JSON-LD for product-specific data instead
    },
    twitter: {
      card: "summary_large_image",
      title: `Buy ${product.title} | ₹${product.price}`,
      description: description.substring(0, 200),
      images: imageUrls.length ? [imageUrls[0]] : [defaultImage],
    },
  };
}

// --- Enhanced JSON-LD for Google Shopping ---
const ProductJsonLd = ({ product, imageUrls, company_id, product_id }) => {
  if (!product) return null;

  const postUrl = `https://bmebharat.com/product/${company_id}/${product_id}`;
  const images = imageUrls.length ? imageUrls : ["https://bmebharat.com/logo_og(1200_630).png"];
  
  const priceValidUntil = new Date();
  priceValidUntil.setFullYear(priceValidUntil.getFullYear() + 1);

  // Calculate availability
  const isAvailable = product.status === "Available" || product.quantity > 0;
  const availability = isAvailable ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";

  // Enhanced schema for Google Shopping
  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    
    // Basic Required Fields
    "name": product.title,
    "image": images,
    "description": product.description || `${product.title} - Available for purchase on BME Bharat`,
    
    // Product Identifiers (CRITICAL for Google Shopping)
    "sku": product.sku || product.product_id,
    "mpn": product.mpn || product.model_number || product.product_id,
    "gtin": product.gtin || product.ean || product.upc || product.product_id,
    
    // Product Categories
    "category": product.category || "General",
    "productType": product.subcategory || product.category,
    
    // Brand Information
    "brand": {
      "@type": "Brand", 
      "name": product.company_name || product.brand || "BME Bharat"
    },

    // Offer Details (MOST IMPORTANT for Shopping Ads)
    "offers": {
      "@type": "Offer",
      "url": postUrl,
      "priceCurrency": "INR",
      "price": product.price ? Number(product.price).toFixed(2) : "0.00",
      "priceValidUntil": priceValidUntil.toISOString().split("T")[0],
      "availability": availability,
      "itemCondition": "https://schema.org/NewCondition",
      "seller": {
        "@type": "Organization",
        "name": product.company_name || "BME Bharat",
        "url": `https://bmebharat.com/company/${company_id}`
      }
    }
  };

  // Add shipping details (assuming free shipping in India)
  jsonLd.offers.shippingDetails = {
    "@type": "OfferShippingDetails",
    "shippingRate": {
      "@type": "MonetaryAmount",
      "value": "0",
      "currency": "INR"
    },
    "shippingDestination": {
      "@type": "DefinedRegion",
      "addressCountry": "IN"
    },
    "deliveryTime": {
      "@type": "ShippingDeliveryTime",
      "handlingTime": {
        "@type": "QuantitativeValue",
        "minValue": "1",
        "maxValue": "2"
      },
      "transitTime": {
        "@type": "QuantitativeValue",
        "minValue": "3",
        "maxValue": "7"
      }
    }
  };

  // Add product specifications
  const additionalProperties = [];
  
  if (product.color) {
    additionalProperties.push({
      "@type": "PropertyValue",
      "name": "color",
      "value": product.color
    });
  }
  
  if (product.size) {
    additionalProperties.push({
      "@type": "PropertyValue",
      "name": "size",
      "value": product.size
    });
  }
  
  if (product.material) {
    additionalProperties.push({
      "@type": "PropertyValue",
      "name": "material",
      "value": product.material
    });
  }

  if (additionalProperties.length > 0) {
    jsonLd.additionalProperty = additionalProperties;
  }

  // Add reviews if available
  if (product.rating_value && product.review_count) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": product.rating_value.toString(),
      "reviewCount": product.review_count.toString(),
      "bestRating": "5",
      "worstRating": "1"
    };
  }

  return (
    <Script
      id={`product-structured-data-${product_id}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      strategy="afterInteractive"
    />
  );
};

// --- Breadcrumb JSON-LD ---
const BreadcrumbJsonLd = ({ product, company_id, product_id }) => {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://bmebharat.com"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Products",
        "item": "https://bmebharat.com/products"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": product.category || "Category",
        "item": `https://bmebharat.com/category/${product.category?.toLowerCase().replace(/\s+/g, '-')}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": product.company_name || "Company",
        "item": `https://bmebharat.com/company/${company_id}`
      },
      {
        "@type": "ListItem",
        "position": 5,
        "name": product.title,
        "item": `https://bmebharat.com/product/${company_id}/${product_id}`
      }
    ]
  };

  return (
    <Script
      id={`breadcrumb-structured-data-${product_id}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      strategy="afterInteractive"
    />
  );
};

// --- FAQ JSON-LD ---
const FAQJsonLd = ({ product, company_name }) => {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `What is the price of ${product.title}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `The price of ${product.title} is ₹${product.price}. This includes GST and other applicable taxes.`
        }
      },
      {
        "@type": "Question",
        "name": `Is ${product.title} available for purchase?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": product.status === "Available" 
            ? `Yes, ${product.title} is currently in stock and available for immediate purchase.` 
            : `Currently, ${product.title} is out of stock. Please check back later.`
        }
      },
      {
        "@type": "Question",
        "name": `What is the shipping time for ${product.title}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `We offer 3-7 business days delivery across India. Express shipping options are also available.`
        }
      }
    ]
  };

  return (
    <Script
      id={`faq-structured-data-${product.product_id}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      strategy="afterInteractive"
    />
  );
};

// --- Main Product Page Component ---
const Page = async ({ params }) => {
  const { company_id, product_id } = params;
  const data = await fetchProduct(product_id);

  if (!data?.product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Product Not Found</h1>
          <p className="text-gray-600">The product you're looking for is not available.</p>
          <a 
            href="/products" 
            className="mt-4 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse Products
          </a>
        </div>
      </div>
    );
  }

  const { product, imageUrls } = data;

  return (
    <>
      {/* Enhanced Structured Data for Google Shopping */}
      <ProductJsonLd
        product={product}
        imageUrls={imageUrls}
        company_id={company_id}
        product_id={product_id}
      />
      
      {/* Breadcrumb Structured Data */}
      <BreadcrumbJsonLd
        product={product}
        company_id={company_id}
        product_id={product_id}
      />
      
      {/* FAQ Structured Data */}
      <FAQJsonLd 
        product={product}
        company_name={product.company_name}
      />

      {/* Main Product Content */}
      <Suspense fallback={<Loader />}>
        <ProductDetails 
          product={product} 
          imageUrls={imageUrls} 
        />
      </Suspense>
    </>
  );
};

export default Page;