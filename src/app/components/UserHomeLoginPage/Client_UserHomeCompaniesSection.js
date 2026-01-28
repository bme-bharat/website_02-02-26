'use client'
import React, { useContext, useEffect, useRef, useState, useMemo } from "react";
import { FaArrowCircleRight } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import CompanyProfileImage from "../UI/CompanyProfileImage";


function Client_UserHomeCompaniesSection() {
  const router = useRouter();
  const [usertype, setUserType] = useState(null)
  const { user } = useContext(AuthContext)
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);
  
  const [companies, setCompanies] = useState([])
  const visibleCards = 5;
  const isResettingRef = useRef(false);
  const [companyImageUrls, setCompanyImageUrls] = useState({})
  const START_INDEX = visibleCards;
  const [currentIndex, setCurrentIndex] = useState(START_INDEX);
  const BUFFER = 3;

   const fetchCompanies = async () => {
    let all_companies = [];
    let companyImageUrls = {};
    try {
      const res = await apiClient.post("/listAllCompanies", {
        command: "listAllCompanies",
        limit: 40
      });

      const companies = res.data.response || [];

      // 🔥 ONLY logo companies
      const logoCompanies = companies.filter(
        (company) => company.fileKey && company.fileKey.trim() !== ""
      );

      // Optional: latest first
      const sortedCompanies = logoCompanies.sort(
        (a, b) =>
          new Date(b.company_created_on) -
          new Date(a.company_created_on)
      );

      // 👉 slider ki ivvali
      setCompanies(sortedCompanies);




      // const companies = res.data.response || [];
      // const sortedCompanies = companies.sort((a, b) => {
      //   return new Date(b.company_created_on) - new Date(a.company_created_on);
      // });
      // all_companies = sortedCompanies || [];
      // setCompanies(prev =>
      //   prev.length === all_companies.length ? prev : all_companies
      // );

      if (sortedCompanies.length < visibleCards) {
        setCompanies([]);
        return;
      }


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
      if (paused || companies.length === 0 || isResettingRef.current) return;
  
      const interval = setInterval(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 2500);
  
      return () => clearInterval(interval);
    }, [paused, companies.length]);
  
  
  
    useEffect(() => {
      if (!trackRef.current) return;
  
      const maxIndex = companies.length + visibleCards;
  
      // 👉 RIGHT END
      if (currentIndex === maxIndex) {
        isResettingRef.current = true;
  
        // wait till animation completes
        setTimeout(() => {
          trackRef.current.style.transition = "none";
          setCurrentIndex(visibleCards);
  
          requestAnimationFrame(() => {
            trackRef.current.style.transition =
              "transform 0.7s ease-in-out";
            isResettingRef.current = false;
          });
        }, 700); // ⬅ SAME as transition duration
      }
  
      // 👉 LEFT END (manual prev)
      if (currentIndex === 0) {
        isResettingRef.current = true;
  
        setTimeout(() => {
          trackRef.current.style.transition = "none";
          setCurrentIndex(companies.length);
  
          requestAnimationFrame(() => {
            trackRef.current.style.transition =
              "transform 0.7s ease-in-out";
            isResettingRef.current = false;
          });
        }, 700);
      }
    }, [currentIndex, companies.length]);

    useEffect(() => {
    const loadVisibleImages = async () => {
      const newUrls = { ...companyImageUrls };

      await Promise.all(
        companies.map(async (company) => {
          if (
            company.fileKey &&
            visibleCompanyIds.includes(company.company_id) &&
            !newUrls[company.company_id]
          ) {
            const imgRes = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: company.fileKey,
              }
            );

            newUrls[company.company_id] = imgRes.data;
          }
        })
      );

      setCompanyImageUrls(newUrls);
    };

    loadVisibleImages();
  }, [currentIndex]);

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

  const sliderCompanies = useMemo(() => [
      ...companies.slice(-visibleCards),
      ...companies,
      ...companies.slice(0, visibleCards)
    ], [companies]);

    const visibleCompanyIds = sliderCompanies
    .slice(
      currentIndex - BUFFER,
      currentIndex + visibleCards + BUFFER
    )
    .map(c => c.company_id);

  const total = companies.length;

  useEffect(() => {
    if (user) {
      setUserType(user?.user_type)
    }
    fetchCompanies()
  }, [])

  const videoRef = useRef(null);

  const CARD_WIDTH = window.innerWidth /5 - 24; // 16px for padding and margin

  const GAP = 8; // gap-2 = 8px
  const SLIDE_WIDTH = CARD_WIDTH + GAP - 1; // ✅ 233px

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
            <span className="font-bold text-h1">{item.company_name?.slice(0, 25) || "N/A"} {item.company_name?.length > 25 && ".."}</span>
            <span className="text-sm text-text_grey -mt-1">{item?.category}</span>
          </div>
          <div className="flex justify-start ">
            <span className="font-medium w-20">Website</span>
            <span className=" text-base">: {item.Website?.slice(0, 23) || "N/A"} {item.Website?.length > 23 && ".."} </span>
          </div>

          <div className="flex justify-start ">
            <span className="font-medium w-20">City</span>
            <span className=" text-base">: {item.company_located_city || "N/A"}</span>
          </div>

          <div className="flex justify-start mb-4">
            <span className="font-medium w-20">State</span>
            <span className=" text-base">: {item.company_located_state?.value || item.company_located_state || "N/A"}</span>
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

  const navigateToCompanyDetails = () => {
    router.push(`/login`);
  };


  const handlecompanyClick = () => {
    router.push(`/login`);
  };

  return (
    <>
      <div className="relative w-full py-6 px-5 flex justify-center">
        <div className="w-full  ">
          <div>
          {/* VIEWPORT */}
          <div
            className="relative overflow-hidden bg-gradient-to-r from-[#2a94ce] to-white rounded-lg h-[280px]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            
            <div className="absolute inset-0 px-6 py-10 ">
              <div className="overflow-hidden h-full ">
                {/* TRACK */}
                <div
                  ref={trackRef}
                  className="
        flex gap-2
        transition-transform duration-300 ease-linear
        will-change-transform
        transform-gpu 
      "
                  style={{
                    transform: `translateX(-${currentIndex * SLIDE_WIDTH}px)`
                  }}
                >
                  {sliderCompanies.map((company, index) => (
                    <div
                      key={`${company.company_id}-${index}`}
                      style={{ minWidth: CARD_WIDTH }}
                      className="group relative"

                      onClick={() => {
                        setPaused(true);          
                        navigateToCompanyDetails(company);
                      }}
                    >
                      {/* background glow */}
                      <div
                        className={`
              absolute inset-0 rounded-3xl transition-all duration-500
              ${getCategoryColor(company.category, index).background}
              ${getCategoryColor(company.category, index).shadow}
            
              z-0
            `}
                      />

                      {/* card */}
                      <div

                        className="
              relative z-10
              h-full w-full
              rounded-2xl
              cursor-pointer
              overflow-hidden
              group
              flex items-center justify-center
            "
                      >
                        {/* ✅ CASE 1: Logo exists */}
                        {companyImageUrls[company.company_id] ? (
                          <>
                            {/* background */}
                            <div className="absolute inset-0 bg-white z-0" />

                            {/* logo */}
                            <CompanyProfileImage
                              fileKey={company.fileKey}
                              imageUrl={companyImageUrls[company.company_id]}
                              name={company.company_name}
                              size={200}
                              list
                              className="
                    relative z-10
                    w-full h-full pt-2
                    object-contain
                    transition-transform duration-500
                    
                  "
                            />
                          </>
                        ) : (
                          /* ✅ CASE 2: NO logo → full bg + initial */
                          <div
                            className="
              absolute inset-0 z-10
              flex items-center justify-center
              bg-white
              text-gray-500
              font-bold
              text-6xl
            "
                          >
                            {company.company_name?.charAt(0).toUpperCase()}
                          </div>
                        )}

                        {/* hover overlay → always TOP */}
                        <div
                          className="
              absolute inset-0 z-20
              bg-black/0
              transition-all duration-300
              pointer-events-none
            "
                        />
                      </div>
                    </div>
                  ))}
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

export default Client_UserHomeCompaniesSection;
