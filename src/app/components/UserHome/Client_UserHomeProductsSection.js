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
import { FaBuilding } from "react-icons/fa";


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
        limit: 9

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

  const slugify = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");


  const navigateToproductDetails = (product) => {
  if (!product) return;

  const slug = slugify(product.title);

  // 🔑 SAME PATTERN AS OTHER PAGES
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

  router.push(`${dashboardPath}/product/${slug}`);
};

  const renderproductCard = (item) => {
  const imageUrl = productsImageUrls[item.product_id];

  return (
    <div
      className="
        w-full
        h-[400px]
        border
        rounded-xl
        p-4
        hover:shadow-lg
        cursor-pointer
        bg-bme_white
        transition-transform duration-300
        hover:scale-[1.02]
      "
      onClick={() => navigateToproductDetails(item)}
    >
      {/* IMAGE */}
      <div className="h-[45%] overflow-hidden">
        <img
          src={imageUrl || setDefaultImage(item?.images[0])}
          alt={item.title}
          onContextMenu={(e) => e.preventDefault()}
          onError={(e) => (e.target.src = "/assets/images/defaultImage.jpg")}
          className="w-full h-full object-contain rounded-lg"
        />
      </div>

      {/* CONTENT */}
      <div className="h-[55%] mt-3 flex flex-col">
        <h4 className="text-h1 font-semibold truncate">
          {item.title || "N/A"}
        </h4>

        <p className="text-text_grey truncate">
          ({item.category?.slice(0, 25) || "N/A"}
          {item.category?.length > 25 && ".."})
        </p>

        <div className="flex items-center mt-2 truncate">
          <FaBuilding className="text-sm mr-2 shrink-0" />
          <span className="truncate">
            {item.company_name?.slice(0, 25) || "N/A"}
            {item.company_name?.length > 25 && ".."}
          </span>
        </div>

        <p className="text-text_grey mt-2 truncate">
          {item.description?.slice(0, 35)}...
        </p>

        <div className="mt-auto pb-2">
          {item?.price && (
            <div className="flex items-center font-semibold text-h1">
              <FaRupeeSign /> {item.price}
            </div>
          )}
          <button className="custom-btn-fill mt-3 w-full">
            View more
          </button>
        </div>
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
      <div className="w-full px-4 bg-bme_grey">

        {/* product Title for Cards ✅ */}
        <h1 className="text-h1 font-bold text-bme_blue my-3 text-left ml-3">
          Products
        </h1>
        {/* product Cards Starts Here */}
        <div className="relative">
          <div
            className="
              grid
              gap-2
              grid-cols-1
              sm:grid-cols-2
              md:grid-cols-3
              lg:grid-cols-5
              xl:grid-cols-5
            "
          >
            {Array.isArray(product) &&
              product.slice(0,9).map((product) => (
                <div key={product.product_id} className="company-card">
                  {renderproductCard(product)}
                </div>
              ))}

            {/* Explore all products Card */}
            <div className="flex justify-center items-center group" onClick={handleproductClick}>
              <div className="company-card flex items-center justify-center p-6 w-[100%] h-[96%] m-2 cursor-pointer ">
                <div className="flex flex-col items-center justify-center">
                  <div className="p-4 bg-bme_blue/10 rounded-full group-hover:bg-bme_blue/20 transition-all duration-300 group-hover:shadow-md">
                    <FaArrowCircleRight className="text-3xl text-bme_blue group-hover:rotate-90 group-hover:scale-110 transition-all duration-500" />
                  </div>
                  <div className="text-center">
                    <p className="m-0 text-2xl font-semibold text-bme_blue tracking-wide">
                      View
                    </p>
                    <p className="m-0 text-xl font-semibold text-bme_blue">
                      All Products
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Client_UserHomeProductsSection;
