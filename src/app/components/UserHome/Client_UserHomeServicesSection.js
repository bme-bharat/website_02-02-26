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
        limit: 7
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

  const navigateToServiceDetails = (service_id) => {
   
    const dashboardPath =
      usertype === "users" ? "/user-dashboard" : usertype === "company" ? "/company-dashboard" : "/admin-dashboard";

    router.push(`${dashboardPath}/service/${service_id}`);
  };
  const renderserviceCard = (item) => {
    const formattedPostedTime = new Date(item.posted_on * 1000).toLocaleDateString("en-GB");

    // Debugging the servicesImageUrls and ensuring it has the correct value
    const imageUrl = servicesImageUrls[item.service_id];

    const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
    const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));

    return (
      <div
        className="border rounded-xl p-4 m-2 hover:shadow-lg cursor-pointer bg-bme_white transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        onClick={() => navigateToServiceDetails(item.service_id)}
      >
        {/* Conditional rendering for video or image */}

        <img
          src={imageUrl || setDefaultImage(item?.images[0])}
          alt={item.title?.slice(0, 15)}
          onContextMenu={(e) => e.preventDefault()}
          onError={(e) => e.target.src = '/assets/images/defaultImage.jpg'}
          className="w-full h-64 object-contain rounded-t-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        />
        <div className="mt-2 truncate">
          <div className="flex flex-col justify-start mb-2 truncate">
            <span className="font-bold truncate">
              {item.company_name?.slice(0, 25) || "N/A"} {item.company_name?.length > 25 && ".."}
            </span>
            <span className="text-sm text-text_grey -mt-1 truncate">{item?.company_category}</span>
          </div>

          <h4 className="text-h1 font-semibold truncate">{item.title?.slice(0, 25) || "N/A"} {item.title?.length > 25 && ".."} </h4>
          <p className="text-text_grey mb-4 truncate">({item.category?.slice(0, 25) || "N/A"} {item.category?.length > 25 && ".."})</p>

          <p className="text-text_grey mb-4 truncate">{item.description.slice(0, 35)}...</p>
          <div className="flex gap-2 items-end h-[17px] truncate">
            {item?.price && (
              <span className="flex font-semibold text-h1 items-center justify-center leading-none truncate">
                <FaRupeeSign /> {item.price}
              </span>
            )}

          </div>

          <button className="custom-btn-fill mt-4 truncate">View more</button>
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
      <div className="max-w-bme p-[3%] md:p-0 md:pt-0 pt-0 mx-auto bg-bme_grey">

        {/* service Title for Cards ✅ */}
        <h1 className="text-h1 font-bold text-bme_blue my-3 text-left ml-3">
          Services
        </h1>
        {/* service Cards Starts Here */}
        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {Array.isArray(service) &&
              service.slice(0, 7).map((service) => (
                <div key={service.service_id} className="company-card">
                  {renderserviceCard(service)}
                </div>
              ))}

            {/* Explore all services Card */}
            <div className="flex justify-center items-center" onClick={handleserviceClick}>
              <div className="company-card flex items-center justify-center p-3 w-[100%] h-[96%] m-2 cursor-pointer bg-bme_grey  transition-transform duration-500 ease-in-out transform hover:scale-[1.015]">
                <p

                  className="m-0 flex items-center text-h1 text-bme_blue underline cursor-pointer"
                >
                  Explore all services <FaArrowCircleRight className="ml-2 text-h1" />
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Client_UserHomeServicesSection;
