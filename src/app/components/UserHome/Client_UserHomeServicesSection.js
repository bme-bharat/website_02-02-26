'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import { FaArrowCircleRight, FaRupeeSign } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";

function Client_UserHomeServicesSection() {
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


  const [service, setService] = useState([])
  const [servicesImageUrls, setServicesImageUrls] = useState({})

  useEffect(() => {
    fetchservices()
    if (user) {
      setUserType(user?.user_type)
    }
  }, [user])

  const fetchservices = async () => {
    let services = []
    let servicesImageUrls = {}
    try {
      const res = await apiClient.post("/getAllServices", {
        command: "getAllServices",
        limit: 9
      });


      const serviceData = res.data.response || [];
      const sortedservices = serviceData.sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
      });

      services = sortedservices
      setService(services)
      const urlsObject = {};

      await Promise.all(
        serviceData.map(async (service) => {
          if (service.images[0]) {
            try {
              const res = await apiClient.post(
                process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                {
                  command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                  key: service.images[0],
                }
              );
              const img_url = await res.data;
              if (img_url) {
                urlsObject[service.service_id] = img_url;
                servicesImageUrls[service.service_id] = img_url
              }
            } catch (error) {
              console.error("Error fetching image URL:", error);
            }
          }
        })
      );
      setServicesImageUrls(urlsObject)
    } catch (error) {
      console.error("Error fetching services:", error);
      return {
        services: [],
        servicesImageUrls: ''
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

  const navigateToServiceDetails = (service) => {
    if (!service) return;

  const slug = slugify(service.title);

  sessionStorage.setItem(
    "selected_service_id",
    service.service_id
  );

    const dashboardPath =
      usertype === "users" ? "/user-dashboard" : usertype === "company" ? "/company-dashboard" : "/admin-dashboard";

    router.push(`${dashboardPath}/service/${slug}`);
  };
  const renderserviceCard = (item) => {
  const imageUrl = servicesImageUrls[item.service_id];

  return (
    <div
      className="
        w-full
        h-[380px]
        border
        rounded-xl
        p-4
        hover:shadow-lg
        cursor-pointer
        bg-bme_white
        transition-transform duration-300
        hover:scale-[1.02]
      "
      onClick={() => navigateToServiceDetails(item)}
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
        <div className="mb-2 truncate">
          <span className="font-bold truncate">
            {item.company_name?.slice(0, 25) || "N/A"}
            {item.company_name?.length > 25 && ".."}
          </span>
          <p className="text-sm text-text_grey truncate">
            {item.company_category}
          </p>
        </div>

        <h4 className="text-h1 font-semibold truncate">
          {item.title?.slice(0, 25) || "N/A"}
          {item.title?.length > 25 && ".."}
        </h4>

        <p className="text-text_grey truncate">
          ({item.category?.slice(0, 25) || "N/A"}
          {item.category?.length > 25 && ".."})
        </p>

        <p className="text-text_grey mt-2 truncate">
          {item.description?.slice(0, 35)}...
        </p>

        <div className="mt-auto pb-2">
          {item?.price && (
            <div className="flex items-center font-semibold text-h1">
              <FaRupeeSign /> {item.price}
            </div>
          )}
          <button className="custom-btn-fill w-full">
            View more
          </button>
        </div>
      </div>
    </div>
  );
};


  const handleserviceClick = () => {
    router.push(
      usertype === "users"
        ? "/user-dashboard/service"
        : usertype === "company" ? "/company-dashboard/service"
          : "/admin-dashboard/service"
    );

  };

  return (
    <>
      <div className="w-full pb-4 px-4 bg-bme_grey">

        {/* service Title for Cards ✅ */}
        <h1 className="text-h1 font-bold text-bme_blue my-3 text-left ml-3">
          Services
        </h1>
        {/* service Cards Starts Here */}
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

            {Array.isArray(service) &&
              service.slice(0, 9).map((service) => (
                <div key={service.service_id} className="company-card">
                  {renderserviceCard(service)}
                </div>
              ))}

            {/* Explore all services Card */}
            <div className="flex justify-center items-center group" onClick={handleserviceClick}>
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
                      All Services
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

export default Client_UserHomeServicesSection;
