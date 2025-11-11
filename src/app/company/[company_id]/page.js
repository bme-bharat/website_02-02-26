import React from "react";
import CompanyDetails from "./CompanyDetails";
import apiClient from "@/app/utils/apiClient";

const fetchCompany = async (company_id) => {
  let imageUrl = "";
  let companyData = {};

  try {
    const response = await apiClient.post("/getCompanyDetails", {
      command: "getCompanyDetails",
      company_id,
    });

    if (response.data.status === "success") {
      // handle if API returns array or object
      const data = response.data.status_message;
      companyData = Array.isArray(data) ? data[0] || {} : data || {};
    }

    const fileKey = companyData?.fileKey;
    if (fileKey) {
      const imgResponse = await apiClient.post(
        process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
        {
          command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
          key: fileKey,
        }
      );
      if (imgResponse.status === 200) {
        imageUrl = imgResponse.data;
      }
    }
  } catch (error) {
    console.error("Error fetching company:", error);
  }

  return { companyData, imageUrl };
};

export async function generateMetadata({ params }) {
  const { company_id } = params;
  const { companyData, imageUrl } = await fetchCompany(company_id);

  // default OG image
  let finalImageUrl = imageUrl || "https://bmebharat.com/logo_og(1200_630).png";

  try {
    const imgResponse = await fetch(finalImageUrl, { method: "HEAD", cache: "no-store" });
    if (!imgResponse.ok) {
      finalImageUrl = "https://bmebharat.com/logo_og(1200_630).png";
    }
  } catch {
    finalImageUrl = "https://bmebharat.com/logo_og(1200_630).png";
  }

  // if no company found
  if (!companyData?.company_name) {
    return {
      title: "Company not found | BME Bharat",
      description: "This company may have been deleted or is unavailable.",
      openGraph: {
        title: "Company not found | BME Bharat",
        description: "This company may have been deleted or is unavailable.",
        images: [
          { url: "https://bmebharat.com/logo_og(1200_630).png" },
        ],
        url: `https://bmebharat.com/company/${company_id}`,
      },
      twitter: {
        card: "summary_large_image",
        title: "Company not found | BME Bharat",
        description: "This company may have been deleted or is unavailable.",
        images: ["https://bmebharat.com/logo_og(1200_630).png"],
      },
    };
  }

  const companyName = companyData.company_name || "BME Bharat Company";
  const companyDesc = companyData.company_description || "View company details on BME Bharat.";

  return {
    title: `${companyName} | BME Bharat`,
    description: companyDesc,
    openGraph: {
      title: `${companyName} | BME Bharat`,
      description: companyDesc,
      url: `https://bmebharat.com/company/${company_id}`,
      images: [
        {
          url: finalImageUrl,
          width: 1200,
          height: 630,
          alt: companyName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${companyName} | BME Bharat`,
      description: companyDesc,
      images: [finalImageUrl],
    },
  };
}

const page = async ({ params }) => {
  const { company_id } = params;
  return <CompanyDetails company_id={company_id} />;
};

export default page;
