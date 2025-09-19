'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import defaultImage from "../../../../public/assets/images/defaultImage.jpg";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import { FaArrowCircleRight, FaRupeeSign } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import { Smooch } from "next/font/google";

function Client_UserHomeProductsSection() {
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
      const res = await apiClient.post("/getAllProducts", {
        command: "getAllProducts",
        limit: 7

      });


      const productData = res.data.response || [];
      const sortedproducts = productData.sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
      });

      products = sortedproducts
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

  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/defaultImage.jpg";
  };

  const navigateToproductDetails = (product_id) => {
 
    const dashboardPath =
      usertype === "users" ? "/user-dashboard" : usertype === "company" ? "/company-dashboard" : "/admin-dashboard";

    router.push(`${dashboardPath}/product/${product_id}`);
  };
  const renderproductCard = (item) => {
    const formattedPostedTime = new Date(item.posted_on * 1000).toLocaleDateString("en-GB");

    // Debugging the productsImageUrls and ensuring it has the correct value
    const imageUrl = productsImageUrls[item.product_id];

    const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
    const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));

    return (
      <div
        className="border rounded-xl p-4 m-2 hover:shadow-lg cursor-pointer bg-bme_white transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        onClick={() => navigateToproductDetails(item.product_id)}
      >
        {/* Conditional rendering for video or image */}

        <img
          src={imageUrl || setDefaultImage(item?.images[0])}
          alt={item.title?.slice(0, 15)}
          onContextMenu={(e) => e.preventDefault()}
          onError={(e) => e.target.src = '/assets/images/defaultImage.jpg'}
          className="w-full h-64 object-contain rounded-t-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        />
        <div className="mt-2">
          <div className="flex flex-col justify-start mb-2 truncate">
            <span className="font-bold">
              {item.company_name?.slice(0, 25) || "N/A"} {item.company_name?.length > 25 && ".."}
            </span>
            <span className="text-sm text-text_grey -mt-1 truncate">{item?.company_category}</span>
          </div>

          <h4 className="text-h1 font-semibold truncate">{item.title?.slice(0, 25) || "N/A"} {item.title?.length > 25 && ".."} </h4>
          <p className="text-text_grey mb-4 truncate" >({item.category?.slice(0, 25) || "N/A"} {item.category?.length > 25 && ".."})</p>

          <p className="text-text_grey mb-4 truncate" >{item.description.slice(0, 35)}...</p>
          <div className="flex gap-2 items-end h-[17px]">
            {item?.price && (
              <span className="flex font-semibold text-h1 items-center justify-center leading-none truncate">
                <FaRupeeSign /> {item.price}
              </span>
            )}

          </div>

          <button className="custom-btn-fill mt-4">View more</button>
        </div>
      </div>
    );
  };

  const handleproductClick = () => {
    router.push(
      usertype === "users"
        ? "/user-dashboard/product"
        : usertype === "company" ? "/company-dashboard/product"
          : "/admin-dashboard/product"
    );

  };

  return (
    <>
      <div className="max-w-bme p-[3%] md:p-0 md:pt-0 pt-0 mx-auto bg-bme_grey">

        {/* product Title for Cards ✅ */}
        <h1 className="text-h1 font-bold text-bme_blue my-3 text-left ml-3">
          Products
        </h1>
        {/* product Cards Starts Here */}
        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {Array.isArray(product) &&
              product.slice(0, 7).map((product) => (
                <div key={product.product_id} className="company-card">
                  {renderproductCard(product)}
                </div>
              ))}

            {/* Explore all products Card */}
            <div className="flex justify-center items-center" onClick={handleproductClick}>
              <div className="company-card flex items-center justify-center p-3 w-[100%] h-[96%] m-2 cursor-pointer bg-bme_grey  transition-transform duration-500 ease-in-out transform hover:scale-[1.015]">
                <p

                  className="m-0 flex items-center text-h1 text-bme_blue underline cursor-pointer"
                >
                  Explore all products <FaArrowCircleRight className="ml-2 text-h1" />
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Client_UserHomeProductsSection;
