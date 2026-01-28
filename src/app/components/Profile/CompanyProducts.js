'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import { FaArrowCircleRight, FaRupeeSign } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";

function CompanyProducts({ company_id }) {
  const router = useRouter();
  const [usertype, setUserType] = useState(null)
  const { user } = useContext(AuthContext)
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

 
  const [loading, setLoading] = useState(true)

  const [product, setProduct] = useState([])
  const [productsImageUrls, setProductsImageUrls] = useState({})

  useEffect(() => {
    fetchproducts()
    if (user) {
      setUserType(user?.user_type)
    }
  }, [user])

  const fetchproducts = async () => {
    let products = []
    let productsImageUrls = {}
    try {
      const res = await apiClient.post("/getProductsByCompanyId", {
        command: "getProductsByCompanyId",
        company_id: company_id,
        limit: 6
      });


      const productData = res.data.response || [];
      const sortedproducts = productData.sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
      });

      products = productData
      setProduct(products)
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
      setProductsImageUrls(urlsObject)
    } catch (error) {
      console.error("Error fetching products:", error);
      return {
        products: [],
        productsImageUrls: ''
      }
    } finally {
      setLoading(false)
    }
  };

  const videoRef = useRef(null);

  const handleVideoClick = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };

  const slugify = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");


 const navigateToproductDetails = (product) => {
  if (!user || !usertype || !product) {
    return router.push('/login');
  }

  const slug = slugify(product.title);

  // 🔑 SAME GLOBAL PATTERN
  sessionStorage.setItem(
    "selected_product_id",
    product.product_id
  );

  const dashboardPath =
    usertype === "users"
      ? "/user-dashboard"
      : usertype === "company"
      ? "/company-dashboard"
      : "/admin-dashboard";

  router.push(`${dashboardPath}/product/${slug}?pid=${product.product_id}`);
};



  if (!loading && product?.length === 0) {
  return (
    <div className="min-h-[450px] flex items-center justify-center">
    <div className="max-w-bme mx-auto mt-4 p-8 text-center">
      <div >
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          No products yet
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          No products have been posted yet.
        </p>
      </div>
    </div>
    </div>
  );
}

    const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/product-defaultImage.webp";
  };

  const renderproductCard = (item) => {
    const formattedPostedTime = new Date(item.posted_on * 1000).toLocaleDateString("en-GB");
    const imageUrl = productsImageUrls[item.product_id];

    const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
    const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));

    return (
      <div
        className="border rounded-xl p-4 m-2 hover:shadow-lg cursor-pointer bg-bme_white transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        onClick={() => navigateToproductDetails(item)}
      >
        <img
          src={imageUrl || setDefaultImage(item?.fileKey)}
          alt={item.title?.slice(0, 15)}
          onContextMenu={(e) => e.preventDefault()}
          className="w-full h-64 object-contain rounded-t-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        />
        <div className="mt-2">
          <div className="flex flex-col justify-start mb-2">
            <span className="font-bold ">
              {item.company_name?.slice(0, 25) || "N/A"} {item.company_name?.length > 20 && ".."}
            </span>
            <span className="text-xs text-text_grey -mt-1">{item?.company_category}</span>
          </div>

          <h4 className="text-h1 font-semibold">{item.title?.slice(0, 20) || "N/A"} {item.title?.length > 20 && ".."} </h4>
          <p className="text-text_grey mb-4">({item.category?.slice(0, 25) || "N/A"} {item.category?.length > 25 && ".."})</p>

          <p className="text-text_grey mb-4">{item.description.slice(0, 25)}...</p>
          <div className="flex gap-2 items-end h-[17px]">
            {item?.price && (
              <span className="flex font-semibold text-h1 items-center justify-center leading-none">
                <FaRupeeSign /> {item.price}
              </span>
            )}

          </div>

          <button className="custom-btn-fill mt-4">View more</button>
        </div>
      </div>
    );
  };

  return (
    <>
    <div className="min-h-[450px]">
      <div className="max-w-bme  md:pt-0 pt-0  mx-auto">
        {/* product Cards Starts Here */}
        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {Array.isArray(product) &&
              product?.map((product) => (
                <div key={product.product_id} className="company-card">
                  {renderproductCard(product)}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

export default CompanyProducts;
