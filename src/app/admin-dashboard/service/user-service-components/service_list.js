'use client'
import React, { useState, useEffect, useContext, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LoaderButton from "@/app/components/LoaderButton";
import { AuthContext } from "@/app/context/AuthContext";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import apiClient from "@/app/utils/apiClient";
import Highlighter from "@/app/utils/SearchQueryHighlighter";
import { IoPaperPlaneSharp } from "react-icons/io5";
import { SlidersHorizontal } from "lucide-react";
import { FaSearch, FaEdit, FaRupeeSign, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { MdDelete, MdContactPhone } from "react-icons/md";
import { ImCross } from "react-icons/im";
import { TiInfo } from "react-icons/ti";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import { product_category } from "@/app/constants/Data";
import { ChevronDown, ChevronUp } from "lucide-react";

import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";


const CategoryFilter = ({ product_category_data, selectedCategories, setSelectedCategories, onClear ,handleSearchResults}) => {
  const [isOpen, setIsOpen] = useState(false);
  const handleCheckboxChange = (category) => {
    const updatedCategories = selectedCategories.includes(category)
      ? selectedCategories.filter((c) => c !== category)
      : [...selectedCategories, category];

    setSelectedCategories(updatedCategories);

    if (handleSearchResults) {
      handleSearchResults("", updatedCategories); // 🔑 call parent function
    }
  };

const handleClear = () => {
  const clearedCategories = [];
  setSelectedCategories(clearedCategories);
  if (onClear) onClear(clearedCategories); // trigger parent refresh with empty array
};


  return (
    <div className="my-0 mb-4 md:my-4">
      {/* Small screen toggle button */}
      <div
        className="md:hidden flex items-center justify-between cursor-pointer w-full pr-3"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h4 className="flex items-center justify-center gap-2">
          Filter by category {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </h4>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleClear();
            setIsOpen(false);
          }}
          className="px-3 py-1 custom-btn"
        >
          Clear
        </button>
      </div>

      {/* Large screen header */}
      <div className="hidden md:flex justify-between items-center">
        <h4 className="font-semibold mb-2">Select categories</h4>
        <button onClick={handleClear} className="px-3 py-1 custom-btn">
          Clear
        </button>
      </div>

      <div className={`${isOpen ? "block" : "hidden"} md:block space-y-2 mt-2`}>
        {product_category_data?.map((category) => (
          <div key={category} className="flex items-start">
            <input
              type="checkbox"
              id={category}
              value={category}
              checked={selectedCategories.includes(category)}
              onChange={() => handleCheckboxChange(category)}
              className="mr-2 mt-1.5"
            />
            <label htmlFor={category}>{category}</label>
          </div>
        ))}
      </div>
    </div>
  );
};
const PromotionalSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const [imageErrors, setImageErrors] = useState({});
  const [imagesLoaded, setImagesLoaded] = useState({});
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Fetch banners from AWS API
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        setLoading(true);
        
        // Call your getBannerImages API for the main banner
        const response = await apiClient.post('getBannerImages', {
          command: 'getBannerImages',
          banners_id: 'webServiceAd01'
        });

        if (response.data.status === 'success' && response.data.response.length > 0) {
          const bannerData = response.data.response[0];
          
          if (bannerData.files && bannerData.files.length > 0) {
            const transformedBanners = await Promise.all(
              bannerData.files.map(async (file, index) => {
                try {
                  const signedUrlResponse = await apiClient.post(
                    process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                    {
                      command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                      bucket_name: 'bme-app-admin-data',
                      key: file.fileKey
                    }
                  );
                  const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(file.fileKey);

                  return {
                    id: index + 1,
                    title: file.title || `Banner ${index + 1}`,
                    description: file.description || "Discover amazing products",
                    image: signedUrlResponse.data || file.fallbackImage || "https://placehold.co/800x400/3B82F6/FFFFFF?text=Banner+Image",
                    fallbackImage: "https://placehold.co/800x400/3B82F6/FFFFFF?text=Banner+Image",
                    cta: file.category || "Learn More",
                    targetUrl: file.redirect?.target_url || "#",
                    fileKey: file.fileKey,
                    mediaType: isVideo ? 'video' : 'image'
                  };
                } catch (error) {
                  console.error('Error getting signed URL for banner:', error);
                  return {
                    id: index + 1,
                    title: file.title || `Banner ${index + 1}`,
                    description: file.description || "Discover amazing products",
                    image: file.fallbackImage || "https://placehold.co/800x400/3B82F6/FFFFFF?text=Banner+Image",
                    fallbackImage: "https://placehold.co/800x400/3B82F6/FFFFFF?text=Banner+Image",
                    cta: file.category || "Learn More",
                    targetUrl: file.redirect?.target_url || "#",
                    fileKey: file.fileKey
                  };
                }
              })
            );
            setBanners(transformedBanners);
          }
        }
      } catch (err) {
        console.error('Error fetching banners:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBanners();
  }, []);

  const handleImageError = (bannerId) => {
    setImageErrors(prev => ({ ...prev, [bannerId]: true }));
  };

  const handleImageLoad = (bannerId) => {
    setImagesLoaded(prev => ({ ...prev, [bannerId]: true }));
  };

  const getImageUrl = (banner) => {
    return imageErrors[banner.id] ? banner.fallbackImage : banner.image;
  };

  const handleBannerClick = (banner) => {
    if (banner.targetUrl && banner.targetUrl !== "#") {
      window.open(banner.targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  useEffect(() => {
    if (banners.length === 0) return;

    setProgress(0);
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 0;
        return prev + 1;
      });
    }, 50);

    return () => {
      clearInterval(interval);
      clearInterval(progressInterval);
    };
  }, [currentSlide, banners.length]);

  const nextSlide = () => {
    if (banners.length === 0) return;
    setProgress(0);
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    if (banners.length === 0) return;
    setProgress(0);
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const goToSlide = (index) => {
    if (banners.length === 0) return;
    setProgress(0);
    setCurrentSlide(index);
  };

  // Simple whitesmoke placeholder
  const SimplePlaceholder = () => (
    <div className="relative w-full h-72 md:h-96 rounded-2xl overflow-hidden shadow-2xl bg-whitesmoke">
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center text-gray-500">
       
        
        </div>
      </div>
    </div>
  );

  if (loading || banners.length === 0) {
    return <SimplePlaceholder />;
  }

  return (
    <div className="relative mt-2 mx-auto aspect-[5/1] rounded-2xl overflow-hidden group bg-gray-200">
      {/* Slides */}
      <div className="relative w-full h-full">
        {banners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
              index === currentSlide 
                ? 'opacity-100 transform translate-x-0' 
                : 'opacity-0 transform translate-x-4'
            }`}
          >
            {/* Background Image/Video Container */}
            <div className="absolute inset-0">
              {banner.mediaType === 'video' ? (
                <video
                  src={getImageUrl(banner)} // The signed URL acts as the video source
                  alt={banner.title}
                  className="w-full h-full object-cover"
                  autoPlay // Start video automatically
                  loop // Play continuously
                  muted // Must be muted for autoPlay to work on most browsers
                  playsInline // Important for mobile devices
                  onError={() => handleImageError(banner.id)} // Fallback on video error
                />
              ) : (
                <img
                  src={getImageUrl(banner)}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                  onError={() => handleImageError(banner.id)}
                  onLoad={() => handleImageLoad(banner.id)}
                />
              )}
            </div>
            
            {/* Text Content - Hidden on mobile, shown on desktop */}
            <div className="relative h-full flex items-center justify-between p-4 md:p-8 lg:p-12">
              {/* Show text content only on medium screens and above */}
              {/* <div 
                className="bg-black/40 backdrop-blur-sm rounded-2xl p-4 md:p-6 max-w-lg z-10 cursor-pointer hidden md:block"
                onClick={() => handleBannerClick(banner)}
              >
                <h2 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold mb-3 md:mb-4 leading-tight text-white">
                  {banner.title}
                </h2>
                <p className="text-sm md:text-base lg:text-lg mb-4 md:mb-6 leading-relaxed text-white">
                  {banner.description}
                </p>
                <button className="bg-white text-gray-800 px-4 md:px-6 lg:px-8 py-2 md:py-3 rounded-xl font-bold text-sm md:text-base lg:text-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg">
                  {banner.cta} →
                </button>
              </div> */}
              
              {/* Mobile overlay with minimal info */}
              {/* <div 
                className="md:hidden absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-sm rounded-xl p-4 z-10 cursor-pointer"
                onClick={() => handleBannerClick(banner)}
              >
                <h3 className="text-lg font-bold text-white mb-2 truncate">
                  {banner.title}
                </h3>
                <button className="bg-white text-gray-800 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-gray-100 transition-colors w-full">
                  {banner.cta}
                </button>
              </div> */}
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows - Hidden on mobile */}
      <button
        onClick={prevSlide}
        className="absolute left-2 md:left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 md:p-3 rounded-full transition-all duration-300 opacity-0 md:group-hover:opacity-100 backdrop-blur-sm border border-white/30 z-20 hidden md:block"
      >
        <svg className="w-4 h-4 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      
      <button
        onClick={nextSlide}
        className="absolute right-2 md:right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 md:p-3 rounded-full transition-all duration-300 opacity-0 md:group-hover:opacity-100 backdrop-blur-sm border border-white/30 z-20 hidden md:block"
      >
        <svg className="w-4 h-4 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Indicators - Smaller on mobile */}
      {/* <div className="absolute bottom-4 md:bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2 md:space-x-3 z-20">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 md:w-4 md:h-4 rounded-full transition-all duration-300 backdrop-blur-sm border border-white/30 ${
              index === currentSlide 
                ? 'bg-white scale-110 md:scale-125' 
                : 'bg-white/40 hover:bg-white/60'
            }`}
          />
        ))}
      </div> */}

      {/* Progress Bar */}
      {/* <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20 z-20">
        <div 
          className="h-full bg-white transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div> */}
    </div>
  );
};
const ServiceList = () => {
  const { user } = useContext(AuthContext);
  const user_type = user?.user_type;
  const isAdmin = ["BME_ADMIN", "BME_EDITOR", "ADMIN", "admin"].includes(user_type);
  const user_id = user?.company_id || user?.user_id;
  const isServiceOwner = (serviceCompanyId) =>
    user_type === "company" && user_id === serviceCompanyId;
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [serviceImageUrls, setServiceImageUrls] = useState({});
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [resultCount, setResultCount] = useState(0);
  const isMounted = useRef(false);
  const [userId, setUserId] = useState("");

  useEffect(() => {
    if (user) setUserId(user.company_id || user.user_id);
    setFilteredServices([]);
  }, [user]);

  const navigateToServiceDetails = (service) => {
  const slug = service.title
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  let url = "";

  if (user_type === "company") {
    url = `/company-dashboard/service/${slug}?sid=${service.service_id}`;
  } else if (user_type === "users") {
    url = `/user-dashboard/service/${slug}?sid=${service.service_id}`;
  } else {
    url = `/admin-dashboard/service/${slug}?sid=${service.service_id}`;
  }

  // 🔥 EXACT PRODUCT BEHAVIOUR
  window.open(url, "_blank", "noopener,noreferrer");
};


  const getContactDetails = async (company_id) => {
    try {
      const res = await apiClient.post("/getContactDetails", {
        command: "getContactDetails",
        target_user_id: company_id,
        user_id: user_id
      });

      if (res.data.status === "success") {
        setContactDetails(res.data.response || []);
        setOpenDiv(true);
      } else {
        setContactDetails([]);
        setOpenDiv(false);
      }
    } catch (error) {
      console.error("Error fetching contact details:", error);
    }
  };
  const [filteredServices, setFilteredServices] = useState([]);
  const fetchServices = async (reset = false, query = "", categories = selectedCategories) => {
    if (!reset && !lastEvaluatedKey) return;

    reset ? setLoading(true) : setIsFetchingMore(true);


    try {
      const trimmedQuery = query.trim();
      const isSearch = trimmedQuery.length > 0;

      let params = {};
      let endpoint = "";

      if (isSearch || categories.length > 0) {
        params = {
          searchQuery: trimmedQuery,
          command: "searchServices",
          categories: categories,
        };
        endpoint = "/searchServices";
      } else {
        params = {
          command: "getAllServices",
          limit: 20,
          lastEvaluatedKey: reset ? null : lastEvaluatedKey,
        };
        endpoint = "/getAllServices";
      }

      if (user_type === "BME_ADMIN") params.access = "BME_ADMIN";

      const response = await apiClient.post(endpoint, params);

      if (response.data.status === "success") {

        const services = response.data.response || [];
        const nextKey = response.data.lastEvaluatedKey || null;

        const updatedServices = reset ? services : [...filteredServices, ...services];
        setFilteredServices(updatedServices);
        setLastEvaluatedKey(nextKey);
        setIsFetchingMoreContext(!!nextKey);
        if (reset) setResultCount(response.data.count || services.length);

        getImageUrls(updatedServices);
      } else if (response.data.status === "error" && reset) {
        setFilteredServices([]);
        setResultCount(0);
      }
    } catch (error) {
      console.error("Error fetching services:", error);
    } finally {
      reset ? setLoading(false) : setIsFetchingMore(false);

    }
  };


  const getImageUrls = async (services) => {
    let urlsObject = {};
    await Promise.all(
      services.map(async (service) => {
        if (service?.images?.[0]) {
          try {
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: service.images[0],
              }
            );
            if (res.data) urlsObject[service.service_id] = res.data;
          } catch (error) {
            console.error("Error fetching image URL:", error);
          }
        }
      })
    );
    setServiceImageUrls((prev) => ({ ...prev, ...urlsObject }));
  };

  useEffect(() => {
    const shouldReset = searchParams.get("reset") === "true";
    if (shouldReset) {
      sessionStorage.clear();
      setFilteredServices([]);
      setServiceImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      fetchServices(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    const cachedServices = sessionStorage.getItem("serviceList");
    const cachedKey = sessionStorage.getItem("lastEvaluatedKey");
    const cachedScroll = sessionStorage.getItem("serviceListScroll");
    const cachedImages = sessionStorage.getItem("serviceImageUrls");

    if (cachedServices) {
      const services = JSON.parse(cachedServices);
      setFilteredServices(services);
      setLastEvaluatedKey(cachedKey || null);
      setServiceImageUrls(cachedImages ? JSON.parse(cachedImages) : {});
      setResultCount(services.length);
      if (cachedScroll) {
        setTimeout(() => {
          window.scrollTo({ top: parseInt(cachedScroll), behavior: "smooth" });
        }, 50);
      }
      getImageUrls(services);
    } else {
      fetchServices(true);
    }
    isMounted.current = true;
  }, [user_type, user_id, searchParams]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.setItem("serviceList", JSON.stringify(filteredServices));
      sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
      sessionStorage.setItem("serviceListScroll", window.scrollY);
      sessionStorage.setItem("serviceImageUrls", JSON.stringify(serviceImageUrls));
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [filteredServices, lastEvaluatedKey, serviceImageUrls]);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 200 &&
        !isFetchingMore &&
        lastEvaluatedKey
      ) {
        fetchServices(false, searchQuery);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFetchingMore, lastEvaluatedKey, filteredServices, searchQuery]);
  
  useEffect(() => {
   fetchServices(true);
  }, []);

  const product_category_data = Object.keys(product_category);
  const handleSearchResults = async (query, categories = selectedCategories) => {
    setSearchQuery(query);
    setFilteredServices([]);
    setLastEvaluatedKey(null);
    if (query.trim() === "" && categories.length === 0) {
      setFilteredServices([]);
      setLastEvaluatedKey(null);
      setResultCount(0);
      await fetchServices(true, "", []);
    } else {
      await fetchServices(true, query, categories);
    }
  };


  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 200);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollButton = () => {
    if (showScrollTop) {
      sessionStorage.clear();
      setFilteredServices([]);
      setServiceImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      setSelectedCategories([]);
      fetchServices(true, "", []);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  };

  const [selectedCategories, setSelectedCategories] = useState([]);

  const slugify = (text = "") =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-");

  const navigateToCompanyDetails = (company) => {
    sessionStorage.setItem(
      "admin_selected_company",
      JSON.stringify({
        company_id: company.company_id,
        company_name: company.company_name,
      })
    );

    sessionStorage.setItem("serviceList", JSON.stringify(filteredServices));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("serviceListScroll", window.scrollY);
    sessionStorage.setItem("serviceImageUrls", JSON.stringify(serviceImageUrls));

    const slug = slugify(company.company_name);

    if (user_type === 'company') {
      router.push(`/company-dashboard/company/${slug}`);
    } else if (user_type === 'users') {
      router.push(`/user-dashboard/company/${slug}`);
    } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
      router.push(`/admin-dashboard/company/${slug}`);
    }
  };

  const handleEditPress = (service_id) => {

    sessionStorage.setItem("serviceList", JSON.stringify(filteredServices));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("serviceListScroll", window.scrollY);
    sessionStorage.setItem("serviceImageUrls", JSON.stringify(serviceImageUrls));

    if (user_type === 'company') {
      router.push(`/company-dashboard/service/edit/?service_id=${encodeURIComponent(JSON.stringify(service_id))}`);
    } else if (user_type === 'users') {
      router.push(`/user-dashboard/service/edit/?service_id=${encodeURIComponent(JSON.stringify(service_id))}`);
    } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
      router.push(`/admin-dashboard/service/edit/?service_id=${encodeURIComponent(JSON.stringify(service_id))}`);
    }
  };


  const handleDelete = async (service) => {
    const service_id = service.service_id;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/deleteService', {
          command: "deleteService",
          user_id: service.company_id,
          service_id: service_id,
        });

        const deleteRequests = [];

        if (service?.images) {
          deleteRequests.push(
            ...service.images.map((fileKey) =>
              apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey })
            )
          );
        }

        if (service?.files) {
          deleteRequests.push(
            ...service.files.map((fileKey) =>
              apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey })
            )
          );
        }

        if (service?.videos) {
          deleteRequests.push(
            ...service.videos.map((fileKey) =>
              apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey })
            )
          );
        }

        await Promise.all(deleteRequests);

        if (response.data.status === 'success') {

          toast.success("Service has been successfully deleted.");
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
    }
  };
  const handleClearCategories = () => {
    setSelectedCategories([]);
    handleSearchResults(searchQuery, []);
  };


  return (
    <div className="w-full min-h-screen bg-[#f5f5f5] relative">
      {/* Banner Section - Full width without max-w-bme */}
      <div className="w-full bg-bme_grey px-4">
        <div>
          <div>
            <PromotionalSlider />
          </div>
        </div>
      </div>

      {/* TOP FILTER BAR (Sidebar version) */}
      <div className="flex items-center gap-3 px-5 mt-4">

        {/* CATEGORIES BUTTON */}
        <button
          onClick={() => setCategoryModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-3
          border border-gray-300 rounded-lg
          text-md font-medium bg-white hover:bg-gray-50"
        >
        <SlidersHorizontal size={14} className="text-gray-600" />
          
          Categories
        </button>

        {/* SEARCH BAR */}
        <div className="relative w-full sm:w-[360px] md:w-[420px]">
          <input
            type="text"
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => handleSearchResults(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearchResults(searchQuery);
              if (e.key === "Escape") handleSearchResults("");
            }}
            className="p-3 pl-10 border border-gray-300 rounded-lg
            w-full focus:border-gray-400"
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>

        {/* RESULT COUNT */}
        {/* {!loading && (
        <p className="text-text_grey text-sm">
          {resultCount > 0 ? `${resultCount} services found` : "No services found"}
        </p>
      )} */}
      </div>

      {/* SELECTED CATEGORY CHIPS */}
      {selectedCategories.length > 0 && (
        <div className="flex items-center gap-2 px-5 mt-2">
          {selectedCategories.map((cat) => (
            <div
              key={cat}
              className="flex items-center gap-1 bg-blue-100 text-blue-800
              px-3 py-1 rounded-full text-sm font-medium"
            >
              <span>{cat}</span>
              <button
                onClick={() => {
                  const updated = selectedCategories.filter(c => c !== cat);
                  setSelectedCategories(updated);
                  handleSearchResults(searchQuery, updated);
                }}
                className="text-blue-600 hover:text-red-500"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}



      {/* Content Section - WITH max-w-bme */}
      <div className="w-full mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row gap-2">
          {/* Right Content - Services List */}
          <div className="flex-1">
            {loading && <Loader />}

            {filteredServices?.length > 0 ? (
              <div className=" grid
                grid-cols-1        
                md:grid-cols-2     
                lg:grid-cols-4
                xl:grid-cols-4
                2xl:grid-cols-5   
                gap-2 sm:gap-3 md:gap-2 
              ">
                {filteredServices.map((service) => (
                  <div
                    key={service.service_id}
                    onClick={() => navigateToServiceDetails(service)}
                    className="p-3 bg-bme_white rounded-xl shadow-sm hover:shadow-lg 
               transition-all duration-300 border border-gray-100 h-[390px]
               flex flex-col cursor-pointer 
                w-full mx-auto"
                  >

                    {/* LEFT: IMAGE */}
                    <div className="w-full h-[55%] mb-2">
                      <div className="w-full h-full bg-white rounded-lg overflow-hidden 
                                      flex items-center justify-center">
                        {loading ? (
                          <div className="w-full h-full bg-gray-200 animate-pulse rounded"></div>
                        ) : serviceImageUrls[service.service_id] ? (
                          <img
                            src={serviceImageUrls[service.service_id]}
                            alt={service.title}
                            loading="lazy"
                            decoding="async"
                            width="320"
                            height="192"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 rounded"></div>
                        )}
                      </div>
                    </div>

                    {/* RIGHT: DETAILS */}

                    <div className="flex flex-col h-[45%]">

                      {/* Title */}
                      <h4 className="text-[13px] font-semibold text-gray-800 mb-1
                        line-clamp-2 leading-[18px] min-h-[36px]">
                        <SearchQueryHighlighter text={service.title} query={searchQuery} className="text-[13px]"
                          nonHighlightClass="text-[13px]" />
                      </h4>

                      {/* PRICE OR CONTACT SUPPLIER */}
                       <div className="flex items-center justify-end mb-2">
                                                {/* {service?.price ? (
                                                  <div
                                                    className={`flex items-center gap-1 ${
                                                      isServiceOwner(service.company_id)
                                                        ? "opacity-50 cursor-not-allowed"
                                                        : ""
                                                    }`}
                                                  >
                                                    <span className="text-[16px] font-semibold text-black">₹</span>
                                                    <span className="text-black font-semibold text-[16px]">
                                                      {service.price}
                                                    </span>
                                                  </div>
                                                ) : (
                                                  <span
                                                    className={`text-[11px] px-4 border rounded-3xl p-2 font-medium
                                                      ${
                                                        isServiceOwner(service.company_id)
                                                          ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                                          : "text-bme_blue border-blue cursor-pointer"
                                                      }`}
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      if (!isServiceOwner(service.company_id)) {
                                                        getContactDetails(service?.company_id);
                                                      }
                                                    }}
                                                  >
                                                    Get Price
                                                  </span>
                                                )} */}
                        
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (!isAdmin(service.company_id)) {
                                                      getContactDetails(service?.company_id);
                                                    }
                                                  }}
                                                  className={`
                                                    flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md transition
                                                    ${
                                                      isServiceOwner(service.company_id)
                                                        ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                                        : "bg-[#075cab] text-white hover:bg-[#064a8c]"
                                                    }
                                                  `}
                                                >
                                                  <IoPaperPlaneSharp className="text-sm fill-white" />
                                                  Contact Supplier
                                                </button>
                        
                                              </div>
                      <div>
                        {/* Description */}
                        <p className="text-text_grey h-11 text-sm mb-1 line-clamp-2">
                          <SearchQueryHighlighter
                            text={service.description}
                            query={searchQuery}
                            className="text-[11px] font-normal"
                            nonHighlightClass="text-[11px] font-normal"
                          />
                        </p>
                      </div>

                      {/* Company name */}
                      <div className="flex flex-col gap-1 mt-auto">
                        <hr />
                        <div
                          className="flex items-center gap-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateToCompanyDetails(service);
                          }}
                        >
                          <SearchQueryHighlighter
                            // maxLength={35}
                            text={service?.company_name}
                            query={searchQuery}
                            className="text-[11px] font-semibold text-gray-800 hover:text-[#075cab] line-clamp-1"
                            nonHighlightClass="text-[11px] hover:text-[#075cab] line-clamp-1"
                          />
                        </div>
                        {!isAdmin && !isServiceOwner(service.company_id) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigateToProductDetails(product);
                            }}
                            className="text-blue-600 text-[11px] text-right -mb-3"
                          >
                            View More...
                          </button>
                        )}
                        {(isAdmin || isServiceOwner(service.company_id)) && (
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditPress(service.service_id);
                              }}
                              className="flex items-center gap-1 px-2 py-1 text-xs 
                                                      border border-blue-500 rounded hover:bg-blue-50"
                            >
                              <FaEdit /> Edit
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(product);
                              }}
                              className="flex items-center gap-1 px-2 py-1 text-xs 
                                             border border-red-500 rounded hover:bg-red-50"
                            >
                              <MdDelete /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* BOTTOM SECTION — ALWAYS STAYS AT BOTTOM */}
                    <div className="mt-auto">

                      {/* Admin Buttons */}
                      {/* {(user.user_type === "BME_ADMIN" || service.company_id === user_id) && (
                        <div className="flex space-x-3 mt-4 pt-3">
                          <button
                            className="custom-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditPress(service.service_id);
                            }}
                          >
                            <FaEdit />
                          </button>

                          <button
                            className="custom-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(service);
                            }}
                          >
                            <MdDelete />
                          </button>
                        </div>
                      )} */}
                    </div>

                  </div>

                ))}
              </div>

            ) : (
              !loading && !searchQuery && <div className="bg-white  min-h-[calc(100vh-64px)] rounded-xl p-8 text-center shadow-sm border border-gray-100">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                  <FaSearch className="text-xl" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No services found</h3>
                <p className="text-text_grey">Try adjusting your search or filter criteria</p>
              </div>
            )}
          </div>
        </div>

        {categoryModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">

            <div className="bg-white text-gray-800 w-full max-w-md rounded-xl shadow-lg p-4">

              {/* MODAL HEADER */}
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">All Services Categories</h3>

                {/* CLOSE ONLY */}
                <button
                  onClick={() => setCategoryModalOpen(false)}
                  className="text-gray-500 hover:text-black"
                >
                  ✕
                </button>
              </div>

              {/* CATEGORY LIST */}
              <div className="max-h-[60vh] overflow-y-auto space-y-2">

                {product_category_data.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategories([cat]);
                      handleSearchResults(searchQuery, [cat]);
                      setCategoryModalOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-md
              bg-white hover:bg-gray-100"
                  >
                    <span className="text-gray-800 text-sm block">
                      {cat}
                    </span>
                  </button>
                ))}

              </div>

              {/* CLEAR FILTER */}
              <button
                onClick={() => {
                  setSelectedCategories([]);
                  handleSearchResults(searchQuery, []);
                  setCategoryModalOpen(false);
                }}
                className="mt-4 text-sm text-blue-600 hover:underline"
              >
                Clear filters
              </button>

            </div>
          </div>
        )}



        {/* Floating scroll-to-top button */}
        {showScrollTop && (
          <button
            onClick={handleScrollButton}
            className="fixed z-[100]  rounded-full bg-gray-100 shadow-lg hover:scale-105 transition cursor-pointer 
           bottom-16 right-4 md:bottom-6 md:right-4"
            title="Scroll to Top"
          >
            <div className="relative w-12 h-12 flex items-center justify-center">
              {/* Outer circular progress ring */}
              <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 36 36">
                <path
                  d="M18 2 
           a 16 16 0 1 1 0 32 
           a 16 16 0 1 1 0 -32"
                  fill="none"
                  stroke="#1f1f27"
                  strokeWidth="2"
                />
                <path
                  d="M18 2 
           a 16 16 0 1 1 0 32"
                  fill="none"
                  stroke="#1f1f27"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="80"
                  strokeDashoffset="20"
                />
              </svg>

              {/* Up Arrow */}
              <svg width="26" height="26" viewBox="0 0 24 24">
                <path
                  d="M6 14 L12 8 L18 14"
                  fill="none"
                  stroke="#075cab"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="100%" stopColor="#1e40af" />
                  </linearGradient>
                </defs>
              </svg>


            </div>
          </button>

        )}

        {/* Contact modal */}
        {openDiv && user_id !== contactDetails.target_user_id && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">
              <div className="absolute top-0 right-4 p-4" onClick={() => setOpenDiv(false)}>
                <ImCross />
              </div>
              <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center">
                <TiInfo className="w-10 h-5 hidden md:flex" />{contactDetails?.successMessage || ''}
              </p>
              {contactDetails.target_user_phone_number && (
                <div className="p-3 border rounded-lg mt-3">
                  <div className="flex justify-start items-center border-b py-1">
                    <p className="w-48 shrink-0">Contact Number</p>
                    <span className="mr-1">:</span>
                    <a href={`tel:${contactDetails?.target_user_phone_number}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500">
                      {contactDetails?.target_user_phone_number}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <CustomToastContainer />
      </div>
    </div>
  );
};


export default ServiceList