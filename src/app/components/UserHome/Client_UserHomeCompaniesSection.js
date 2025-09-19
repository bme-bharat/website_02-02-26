'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import { FaArrowCircleRight } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import UserProfileImage from "../UI/UserProfileImage";

function Client_UserHomeCompaniesSection() {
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


  const [companies, setCompanies] = useState([])
  const [companyImageUrls, setCompanyImageUrls] = useState({})

  const fetchCompanies = async () => {
    let all_companies = [];
    let companyImageUrls = {};
    try {
      const res = await apiClient.post("/listAllCompanies", {
        command: "listAllCompanies",
        limit: 7
      });

      const companies = res.data.response || [];
      const sortedCompanies = companies.sort((a, b) => {
        return new Date(b.company_created_on) - new Date(a.company_created_on); // Sort by createdAt descending
      });
      all_companies = sortedCompanies || [];
      setCompanies(all_companies)
      const urlsObject = {};

      await Promise.all(
        companies.map(async (company) => {
          if (company?.fileKey) {
            const imgRes = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: company?.fileKey,
            });
            const imgUrl = await imgRes.data;
            if (imgUrl) {
              urlsObject[company.company_id] = imgUrl;
            }
          }
        })
      );
      companyImageUrls = urlsObject || {};
      setCompanyImageUrls(companyImageUrls)
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  useEffect(() => {
    if (user) {
      setUserType(user?.user_type)
    }
    fetchCompanies()
  }, [])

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

    return "/assets/images/company-defaultImage.jpg";
  };


  const renderCompanyCard = (item) => {
    return (
      <div
        className="border rounded-xl p-4 m-2 hover:shadow-lg cursor-pointer bg-bme_white  transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        onClick={() => {
          navigateToCompanyDetails(item.company_id);
        }}
      >
        {/* <img
          src={companyImageUrls[item.company_id] || setDefaultImage(item?.fileKey)}
          alt={item.company_name}
          onContextMenu={(e) => e.preventDefault()}
          onError={(e) => e.target.src = '/assets/images/company-defaultImage.jpg'}
          className="h-[200px] w-[280px] mx-auto object-contain rounded transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        /> */}
        <div className="flex justify-center items-center">
          <UserProfileImage fileKey={item.fileKey} imageUrl={companyImageUrls[item.company_id]} name={item.company_name} size={150} fontSize={70} list={true} className="rounded-none" />
        </div>


        <div className="mt-2">
          <div className="flex flex-col justify-start mb-2">
            <span className="font-bold text-h1 truncate">{item.company_name?.slice(0, 25) || "N/A"} {item.company_name?.length > 25 && ".."}</span>
            <span className="text-sm text-text_grey -mt-1 truncate">{item?.category}</span>
          </div>
          <div className="flex justify-start ">
            <span className="font-medium w-20 truncate">Website</span>
            <span className=" text-base truncate">: {item.Website?.slice(0, 23) || "N/A"} {item.Website?.length > 23 && ".."} </span>
          </div>

          <div className="flex justify-start truncate">
            <span className="font-medium w-20 truncate" >City</span>
            <span className=" text-base truncate">: {item.company_located_city || "N/A"}</span>
          </div>

          <div className="flex justify-start mb-4 truncate">
            <span className="font-medium w-20 truncate">State</span>
            <span className=" text-base truncate">: {item.company_located_state?.value || item.company_located_state || "N/A"}</span>
          </div>
          <button

            className=" custom-btn-fill"
          >
            View more
          </button>
        </div>
      </div>
    );
  };

  const navigateToCompanyDetails = (company_id) => {

    const dashboardPath =
      usertype === "users" ? "/user-dashboard" : usertype === "company" ? "/company-dashboard" : "/admin-dashboard"

    router.push(`${dashboardPath}/company/${company_id}`);
  };


  const handlecompanyClick = () => {
    router.push(
      usertype === "users"
        ? "/user-dashboard/company"
        : usertype === "company" ? "/company-dashboard/company" : "/admin-dashboard/company"
    );
  };

  return (
    <>

      <div className="max-w-bme w-full py-1 mx-auto bg-bme_grey">
        {/* companies Title for Cards ✅ */}
        <h1 className="text-h1 font-bold text-bme_blue mt-5 mb-3 text-left ml-3">
          Companies
        </h1>
        {/*Companies card for small screen section ✅ */}
        {/* <div className="relative sm:hidden">
          <div className="flex  justify-end mr-9 mt-[-20px]">
            <p
              onClick={handlecompanyClick}
              className="text-end m-0 text-blue-500 underline cursor-pointer"
            >
              See all
            </p>
          </div>
          <Swiper
            modules={[Pagination]}
            //  // Matches "centeredSlides: true"
            loop={true} // Matches "loop: true"
            spaceBetween={30} // Matches "spaceBetween: 30"
            pagination={{ clickable: true }} // Matches pagination setup
            breakpoints={{
              // Matches "breakpoints"
              1920: {
                slidesPerView: 4,
                spaceBetween: 30,
              },
              1028: {
                slidesPerView: 3,
                spaceBetween: 10,
              },
              990: {
                slidesPerView: 1,
                spaceBetween: 0,
              },
            }}
            slideToClickedSlide={true} // Matches "slideToClickedSlide: true"
            className="centered-slide-carousel"
          >
            {Array.isArray(companies) &&
              companies?.slice(0, 8)
                .map((company) => (
                  <SwiperSlide key={company.company_id}>
                    {renderCompanyCard(company)}
                  </SwiperSlide>
                ))}
          </Swiper>
        </div> */}
        {/*Companies card for large screen section ✅ */}
        <div className="relative ">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {Array.isArray(companies) &&
              companies?.slice(0, 7).map((company) => (
                <div key={company.company_id} className="company-card">
                  {renderCompanyCard(company)}
                </div>
              ))}

            {/* Explore all companies Card */}
            <div className="flex justify-center items-center" onClick={handlecompanyClick}>
              <div className="company-card flex items-center justify-center p-3 w-[100%] h-[96%] m-2  cursor-pointer bg-bme_grey  transition-transform duration-500 ease-in-out transform hover:scale-[1.015]">
                <p

                  className="m-0 flex items-center text-h1 text-bme_blue underline cursor-pointer"
                >
                  Explore all companies <FaArrowCircleRight className="ml-2 text-h1" />
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </>
  );
}

export default Client_UserHomeCompaniesSection;
