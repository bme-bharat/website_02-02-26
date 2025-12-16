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

  const getCategoryColor = (category, index) => {
    const colorSets = [
      {
        background: "bg-gradient-to-br from-gray-400 to-gray-500",
        shadow: "shadow-purple-200/50",
        text: "text-blue-500",
        badge: "bg-gray-100 border border-gray-200",
        arrowBg: "bg-gray-100",
        arrowText: "text-purple-400",

      },
      {
        background: "bg-gradient-to-br from-gray-400 to-gray-500",
        shadow: "shadow-purple-200/50",
        text: "text-blue-500",
        badge: "bg-gray-100 border border-gray-200",
        arrowBg: "bg-gray-100",
        arrowText: "text-purple-400",

      },
      {
        background: "bg-gradient-to-br from-gray-400 to-gray-500",
        shadow: "shadow-purple-200/50",
        text: "text-blue-500",
        badge: "bg-gray-100 border border-gray-200",
        arrowBg: "bg-gray-100",
        arrowText: "text-purple-400",

      },
      {
        background: "bg-gradient-to-br from-gray-400 to-gray-500",
        shadow: "shadow-purple-200/50",
        text: "text-blue-500",
        badge: "bg-gray-100 border border-gray-200",
        arrowBg: "bg-gray-100",
        arrowText: "text-purple-400",

      },
      {
        background: "bg-gradient-to-br from-gray-400 to-gray-500",
        shadow: "shadow-purple-200/50",
        text: "text-blue-500",
        badge: "bg-gray-100 border border-gray-200",
        arrowBg: "bg-gray-100",
        arrowText: "text-purple-400",

      }
    ];

    if (category) {
      const hash = category.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return colorSets[hash % colorSets.length];
    }

    return colorSets[index % colorSets.length];
  };

  const fetchCompanies = async () => {
    let all_companies = [];
    let companyImageUrls = {};
    try {
      const res = await apiClient.post("/listAllCompanies", {
        command: "listAllCompanies",
        limit: 9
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
            <span className="font-bold text-h1 truncate">{item.company_name?.slice(0, 20) || "N/A"} {item.company_name?.length > 25 && ".."}</span>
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
      <div>
        <div className="relative mt-6 mx-auto w-[70%] rounded-2xl overflow-hidden group">
         <div className="relative w-full h-full">
           {/* Explore Companies Image Card */}
          <div
            className="group relative cursor-pointer"
            onClick={handlecompanyClick}
          >
            <div
              className="
                m-2
                aspect-[3/1]
                rounded-2xl
                overflow-hidden
                transition-all
                duration-300
              "
            >
              <img
                src="/assets/images/Exp_comp.jpg"  
                alt="Explore Companies"
                className="
                  w-full
                  h-full
                  object-cover
                  transition-transform
                  duration-500
                "
              />

              {/* Overlay */}
              <div
                className="
                  absolute inset-0
                  
                  flex items-center justify-center
                "
              >
              </div>
            </div>
          </div>
         </div>

        </div>
      </div>












      {/* <div className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.isArray(companies) &&
              companies?.slice(0, 9).map((company, index) => (
                <div
                  key={company.company_id}
                  className="group relative"
                >
                  <div className={`
              absolute inset-0 rounded-3xl transition-all duration-500
              ${getCategoryColor(company.category, index).background}
              ${getCategoryColor(company.category, index).shadow}
              group-hover:opacity-90
            `}></div>

                  <div className="
              relative
              h-[280px]
              rounded-xl
              p-6
              flex
              flex-col
              justify-between
              bg-white/95
              backdrop-blur-sm
              border border-white/50
              shadow-xl
              hover:shadow-2xl
              transition-all duration-300
              cursor-pointer
              group-hover:scale-[1.02]
              overflow-hidden
            " onClick={() => navigateToCompanyDetails(company.company_id)}>

                    <div className="flex flex-col items-center">

                      <div className="relative mb-4">
                        <div className="absolute -inset-4 bg-gradient-to-br from-white/50 to-transparent rounded-2xl blur-md"></div>
                        <div className="relative w-[100px] h-[80px] flex items-center justify-center">
                          <UserProfileImage
                            fileKey={company.fileKey}
                            imageUrl={companyImageUrls[company.company_id]}
                            name={company.company_name}
                            size={100}
                            fontSize={32}
                            list={true}
                            className="rounded-2xl border-4 border-white shadow-lg"
                          />
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-gray-900 text-center mb-2 line-clamp-2 min-h-[56px]">
                        {company.company_name?.slice(0, 30)}
                        {company.company_name?.length>30 && ".."}
                      </h3>

                      <span className={`
                  inline-block px-4 py-1.5 rounded-full text-sm font-semibold
                  ${getCategoryColor(company.category, index).text}
                  ${getCategoryColor(company.category, index).badge}
                  mb-4
                `}>
                        {company.category?.slice(0, 25) || "Technology"}
                        {company.category?.length>25 && ".."}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <span className="text-sm text-gray-500 font-medium">
                          View details
                        </span>
                      </div>
                      <div className={`
                  w-12 h-12 rounded-xl flex items-center justify-center
                  ${getCategoryColor(company.category, index).arrowBg}
                  group-hover:scale-110 transition-transform duration-300
                `}>
                        <svg
                          className={`w-6 h-6 ${getCategoryColor(company.category, index).arrowText}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </div>
                    </div>

                    <div className="absolute bottom-0 right-0 w-32 h-32 opacity-10">
                      <div className={`
                  absolute inset-0 rounded-full
                  ${getCategoryColor(company.category, index).pattern}
                `}></div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div> */}

       {/* Explore All Companies Card */}
        {/* <div
          className="group relative cursor-pointer"
          onClick={handlecompanyClick}
        >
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
                  All Companies
                </p>
              </div>
            </div>
          </div>
        </div> */}

    </>
  );
}

export default Client_UserHomeCompaniesSection;
