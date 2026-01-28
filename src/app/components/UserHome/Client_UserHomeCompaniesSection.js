'use client'
import React, { useContext, useEffect, useRef, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import CompanyProfileImage from "../UI/CompanyProfileImage";

function Client_UserHomeCompaniesSection() {
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [companies, setCompanies] = useState([])
  const [companyImageUrls, setCompanyImageUrls] = useState({})
  const [isNavigating, setIsNavigating] = useState(false);
  const visibleCards = 5;
  const isResettingRef = useRef(false);
  const isMountedRef = useRef(false);
  


  const sliderCompanies = useMemo(() => [
    ...companies.slice(-visibleCards),
    ...companies,
    ...companies.slice(0, visibleCards)
  ], [companies]);


  const router = useRouter();
  const [usertype, setUserType] = useState(null)
  const { user } = useContext(AuthContext)
  const START_INDEX = visibleCards;
  const [currentIndex, setCurrentIndex] = useState(START_INDEX);
  const [cardWidth, setCardWidth] = useState(0);
const [cardHeight, setCardHeight] = useState(240);

const GAP = 8; // gap-2


  const BUFFER = 3;





  // const CARD_WIDTH = window.innerWidth /5 - 24; 


  useEffect(() => {
  const calc = () => {
    setCardWidth(window.innerWidth / 5 - 24);
  };
  calc();
  window.addEventListener("resize", calc);
  return () => window.removeEventListener("resize", calc);
}, []);

const SLIDE_WIDTH = cardWidth + GAP - 1;

useEffect(() => {
  const calc = () => {
    const { cards, height } = getConfigByScreen();
    const availableWidth = window.innerWidth - 64; // padding adjust
    const width = availableWidth / cards - GAP;

    setCardWidth(width);
    setCardHeight(height);
  };

  calc();
  window.addEventListener("resize", calc);
  return () => window.removeEventListener("resize", calc);
}, []);






  const visibleCompanyIds = sliderCompanies
    .slice(
      currentIndex - BUFFER,
      currentIndex + visibleCards + BUFFER
    )
    .map(c => c.company_id);

  const total = companies.length;




  useEffect(() => {
    if (paused || companies.length === 0 || isResettingRef.current) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => prev + 1);
    }, 2500);

    return () => clearInterval(interval);
  }, [paused, companies.length]);

  useEffect(() => {
  isMountedRef.current = true;
}, []);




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


  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }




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

  const getConfigByScreen = () => {
  const w = window.innerWidth;

  if (w < 640) {
    return { cards: 1.5, height: 180 };   // mobile
  }
  if (w < 768) {
    return { cards: 2.2, height: 200 };   // sm
  }
  if (w < 1024) {
    return { cards: 3, height: 220 };     // md
  }
  if (w < 1280) {
    return { cards: 4, height: 240 };     // lg
  }
  if (w < 1536) {
    return { cards: 5, height: 220 };     // xl
  }
  return { cards: 6, height: 280 };       // 2xl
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

  const nextSlide = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentIndex((prev) => prev + 1);
    setTimeout(() => setIsNavigating(false), 700);
  };

  const prevSlide = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentIndex((prev) => prev - 1);
    setTimeout(() => setIsNavigating(false), 700);
  };

  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/company-defaultImage.jpg";
  };

  const slugify = (text = "") =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");



  const navigateToCompanyDetails = (company) => {
    if (!company) return;

    const slug = slugify(company.company_name);

    sessionStorage.setItem(
      "admin_selected_company",
      JSON.stringify(company)
    );

    sessionStorage.setItem(
      "selected_company_id",
      company.company_id
    );
    sessionStorage.setItem("companyImageUrls", JSON.stringify(companyImageUrls));

    if (usertype) {
      if (usertype === "company") router.push(`/company-dashboard/company/${slug}`);
      else if (usertype === "users") router.push(`/user-dashboard/company/${slug}`);
      else if (usertype === "BME_ADMIN" || usertype === "BME_EDITOR")
        router.push(`/admin-dashboard/company/${slug}`);
      else console.error("User type not recognized");
    }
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
      <div className="relative w-full py-6 px-5 flex justify-center">
        <div className="w-full  ">

          {/* VIEWPORT */}
        
           <div
            className="relative overflow-hidden bg-gradient-to-r from-[#2a94ce] to-white rounded-lg"
  style={{ height: cardHeight + 80 }}
            onMouseEnter={() => {
              if (!isMountedRef.current) return;
              setPaused(true);
            }}
            onMouseLeave={() => {
              if (!isMountedRef.current) return;
              setPaused(false);
            }}
          >
 
            <div className="absolute inset-0 px-6 py-10 ">
              <div className="overflow-hidden h-full">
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
  style={{
    minWidth: cardWidth,
    height: cardHeight,
  }}
  className="group relative shrink-0"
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

    </>
  );
}

export default Client_UserHomeCompaniesSection;
