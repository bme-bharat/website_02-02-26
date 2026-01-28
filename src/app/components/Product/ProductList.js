'use client'
import React, { useState, useEffect, useContext, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LoaderButton from "@/app/components/LoaderButton";
import { AuthContext } from "@/app/context/AuthContext";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "../CustomToastContainer";
import { FaSearch, FaEdit, FaRupeeSign, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { MdDelete, MdContactPhone } from "react-icons/md";
import { ImCross } from "react-icons/im";
import { TiInfo } from "react-icons/ti";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import { product_category } from "@/app/constants/Data";
import { ChevronDown, ChevronUp } from "lucide-react";
import Loader from "../Loader";
import { FaBuilding } from "react-icons/fa";
import { toast } from "react-toastify";
import { IoPaperPlaneSharp } from "react-icons/io5";





const CategoryFilter = ({ product_category_data, selectedCategories, setSelectedCategories, onClear, handleSearchResults }) => {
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


// Place this component near the top of your file (e.g., above PromotionalSlider)

const MediaRenderer = ({ fileKey, url, title, onError, onLoad }) => {
  // Determine if the fileKey indicates a video file
  const isVideo = fileKey.toLowerCase().endsWith('.mp4') ||
    fileKey.toLowerCase().endsWith('.mov') ||
    fileKey.toLowerCase().endsWith('.webm');

  if (isVideo) {
    // Render Video Element
    return (
      <video
        src={url}
        alt={title}
        className="w-full h-full object-cover"
        autoPlay // Start playing when visible
        loop     // Loop the video
        muted    // Critical for autoplay to work in browsers
        playsInline // Recommended for mobile
      />
    );
  }

  // Render Image Element (Default for all other file types)
  return (
    <img
      src={url}
      alt={title}
      className="w-full h-full object-cover"
      onError={onError}
      onLoad={onLoad}
    />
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
          banners_id: 'webProductAd01'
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

                  return {
                    id: index + 1,
                    title: file.title || `Banner ${index + 1}`,
                    description: file.description || "Discover amazing products",
                    image: signedUrlResponse.data || file.fallbackImage || "https://placehold.co/800x400/3B82F6/FFFFFF?text=Banner+Image",
                    fallbackImage: "https://placehold.co/800x400/3B82F6/FFFFFF?text=Banner+Image",
                    cta: file.category || "Learn More",
                    targetUrl: file.redirect?.target_url || "#",
                    fileKey: file.fileKey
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
            className={`absolute inset-0 transition-all duration-700 ease-in-out ${index === currentSlide
              ? 'opacity-100 transform translate-x-0'
              : 'opacity-0 transform translate-x-4'
              }`}
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              {banner.fileKey && (
                <MediaRenderer
                  fileKey={banner.fileKey}
                  url={getImageUrl(banner)} // your function that handles fallback
                  title={banner.title}
                  onError={() => handleImageError(banner.id)}
                  onLoad={() => handleImageLoad(banner.id)}
                />
              )}
            </div>

            {/* Text Content - Hidden on mobile, shown on desktop */}
            {/* <div className="relative h-full flex items-center justify-between p-4 md:p-8 lg:p-12"> */}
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
            {/* </div> */}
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


const ProductList = () => {
  const { user } = useContext(AuthContext);
  const user_type = user?.user_type;
  const isAdmin = ["BME_ADMIN", "BME_EDITOR", "ADMIN", "admin"].includes(user_type);
  const isProductOwner = (productCompanyId) =>
    user_type === "company" && user_id === productCompanyId;
  const user_id = user?.company_id || user?.user_id;
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [productImageUrls, setProductImageUrls] = useState({});
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [resultCount, setResultCount] = useState(0);
  const isMounted = useRef(false);
  const [userId, setUserId] = useState("");
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);




  useEffect(() => {
    if (user) setUserId(user.company_id || user.user_id);
    setFilteredProducts([]);
  }, [user]);

 const navigateToProductDetails = (product) => {
  const slug = product.title
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  // 🔑 build url with product_id
  let url = "";

  if (user_type === "company") {
    url = `/company-dashboard/product/${slug}?pid=${product.product_id}`;
  } else if (user_type === "users") {
    url = `/user-dashboard/product/${slug}?pid=${product.product_id}`;
  } else if (user_type === "BME_ADMIN" || user_type === "BME_EDITOR") {
    url = `/admin-dashboard/product/${slug}?pid=${product.product_id}`;
  }

  // 🔥 OPEN IN NEW TAB
  window.open(url, "_blank", "noopener,noreferrer");
};


  useEffect(() => {
  
      fetchProducts(true); // fetch fresh product list


  },[]);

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


  const PAGE_LIMIT = 20;
  const fetchProducts = async (reset = false, query = "", categories = selectedCategories) => {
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
          command: "searchProducts",
          categories: categories,
        };
        endpoint = "/searchProducts";
      } else {
        params = {
          command: "getAllProducts",
          limit: PAGE_LIMIT,
          lastEvaluatedKey: reset ? null : lastEvaluatedKey,
        };
        endpoint = "/getAllProducts";
      }

      if (user_type === "BME_ADMIN") params.access = "BME_ADMIN";

      const response = await apiClient.post(endpoint, params);

      if (response.data.status === "success") {

        const products = response.data.response || [];
        const nextKey = response.data.lastEvaluatedKey || null;
        const updatedProducts = reset ? products : [...filteredProducts, ...products];

        setFilteredProducts(updatedProducts);
        setLastEvaluatedKey(nextKey);
        setIsFetchingMoreContext(!!nextKey);
        if (reset) setResultCount(response.data.count || products.length);

        getImageUrls(products);
      } else if (response.data.status === "error" && reset) {
        setFilteredProducts([])
        setResultCount(0);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      reset ? setLoading(false) : setIsFetchingMore(false);

    }
  };


  const getImageUrls = async (products) => {
    let urlsObject = {};
    await Promise.all(
      products.map(async (product) => {
        if (product?.images?.[0]) {
          try {
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: product.images[0],
              }
            );
            if (res.data) urlsObject[product.product_id] = res.data;
          } catch (error) {
            console.error("Error fetching image URL:", error);
          }
        }
      })
    );
    setProductImageUrls((prev) => ({ ...prev, ...urlsObject }));
  };

  useEffect(() => {
    const shouldReset = searchParams.get("reset") === "true";
    if (shouldReset) {
      sessionStorage.clear();
      setFilteredProducts([]);
      setProductImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      fetchProducts(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    const cachedProducts = sessionStorage.getItem("productList");
    const cachedKey = sessionStorage.getItem("lastEvaluatedKey");
    const cachedScroll = sessionStorage.getItem("productListScroll");
    const cachedImages = sessionStorage.getItem("productImageUrls");

    if (cachedProducts) {
      const products = JSON.parse(cachedProducts);
      setFilteredProducts(products);
      setLastEvaluatedKey(cachedKey || null);
      setProductImageUrls(cachedImages ? JSON.parse(cachedImages) : {});
      setResultCount(products.length);
      if (cachedScroll) {
        setTimeout(() => {
          window.scrollTo({ top: parseInt(cachedScroll), behavior: "smooth" });
        }, 50);
      }
      getImageUrls(products);
    } else {
      fetchProducts(true);
    }
    isMounted.current = true;
  }, [user_type, user_id, searchParams]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.setItem("productList", JSON.stringify(filteredProducts));
      sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
      sessionStorage.setItem("productListScroll", window.scrollY);
      sessionStorage.setItem("productImageUrls", JSON.stringify(productImageUrls));
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [filteredProducts, lastEvaluatedKey, productImageUrls]);

  const loadMoreRef = useRef(null);

  useEffect(() => {
    if (!lastEvaluatedKey) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingMore) {
          fetchProducts(false, searchQuery);
        }
      },
      {
        root: null,
        rootMargin: "200px",
        threshold: 0,
      }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [isFetchingMore, lastEvaluatedKey, searchQuery]);

  const product_category_data = Object.keys(product_category);
  const handleSearchResults = async (query, categories = selectedCategories) => {
    setSearchQuery(query);
    setFilteredProducts([]);
    setLastEvaluatedKey(null);
    if (query.trim() === "" && categories.length === 0) {
      setFilteredProducts([]);
      setLastEvaluatedKey(null);
      setResultCount(0);
      await fetchProducts(true, "", []);
    } else {
      await fetchProducts(true, query, categories);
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
      setFilteredProducts([]);
      setProductImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      setSelectedCategories([]); // clear selected categories
      fetchProducts(true, "", []); // fetch all products
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  };

  const [selectedCategories, setSelectedCategories] = useState([]);

  const slugify = (text = "") =>
    text.toLowerCase().trim().replace(/\s+/g, "-");


  const navigateToCompanyDetails = (product) => {
    if (!product) return;

    // 🔑 store selected company
    sessionStorage.setItem(
      "admin_selected_company",
      JSON.stringify({
        company_id: product.company_id,
        company_name: product.company_name,
      })
    );

    sessionStorage.setItem("productList", JSON.stringify(filteredProducts));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("productListScroll", window.scrollY);
    sessionStorage.setItem("productImageUrls", JSON.stringify(productImageUrls));


    const slug = slugify(product.company_name);
    if (user_type === 'company') {
      router.push(`/company-dashboard/company/${slug}`); // use slug instead of company_id
    } else if (user_type === 'users') {
      router.push(`/user-dashboard/company/${slug}`);
    } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
      router.push(`/admin-dashboard/company/${slug}`);
    }
  };

  const handleEditPress = (product_id) => {

    sessionStorage.setItem("productList", JSON.stringify(filteredProducts));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("productListScroll", window.scrollY);
    sessionStorage.setItem("productImageUrls", JSON.stringify(productImageUrls));

    if (user_type === 'company') {
      router.push(`/company-dashboard/product/edit/?product_id=${encodeURIComponent(JSON.stringify(product_id))}`);
    } else if (user_type === 'users') {
      router.push(`/user-dashboard/product/edit/?product_id=${encodeURIComponent(JSON.stringify(product_id))}`);
    } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
      router.push(`/admin-dashboard/product/edit/?product_id=${encodeURIComponent(JSON.stringify(product_id))}`);
    }
  };



  const handleDelete = async (product) => {

    const product_id = product.product_id;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/deleteProduct', {
          command: "deleteProduct",
          user_id: product.company_id,
          product_id: product_id,
        });

        const deleteRequests = [];

        if (product?.images) {
          deleteRequests.push(
            ...product.images.map((fileKey) =>
              apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey })
            )
          );
        }

        if (product?.files) {
          deleteRequests.push(
            ...product.files.map((fileKey) =>
              apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey })
            )
          );
        }

        if (product?.videos) {
          deleteRequests.push(
            ...product.videos.map((fileKey) =>
              apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey })
            )
          );
        }

        await Promise.all(deleteRequests);

        if (response.data.status === 'success') {
          setFilteredProducts(filteredProducts.filter(post => post.product_id !== product_id));
          toast.success("Product has been successfully deleted.");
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
    handleSearchResults(searchQuery, []); // pass empty array to reset
  };


  return (
    <div className="w-full min-h-screen bg-[#f5f5f5]  relative">
      {/* 🔥 TOP BANNERS SECTION */}
      <div className="w-full bg-bme_grey px-4">
        <div>
          <div >
            <PromotionalSlider />
          </div>
        </div>
      </div>


      {/* TOP FILTER BAR */}
      <div className="flex items-center gap-3 px-5 mt-4">

        {/* CATEGORIES BUTTON */}
        <button
          onClick={() => setCategoryModalOpen(true)}
          className="flex items-center gap-2 px-4 py-3
               border border-gray-300 rounded-lg
               text-md font-medium bg-white hover:bg-gray-50"
        >
          Categories
        </button>

        {/* SEARCH BAR */}
        <div className="relative w-full sm:w-[360px] md:w-[420px]">
  <input
    type="text"
    placeholder="Search products..."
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

      </div>

      {/* SELECTED CATEGORY CHIP */}
{selectedCategories.length > 0 && (
  <div className="flex items-center gap-2 px-5 mt-2">
    {selectedCategories.map((cat) => (
      <div
        key={cat}
        className="flex items-center gap-1 bg-blue-100 text-blue-800
                   px-3 py-1 rounded-full text-sm font-medium"
      >
        <span>{cat}</span>

        {/* ❌ CLEAR */}
        <button
          onClick={() => {
            setSelectedCategories([]);
            handleSearchResults(searchQuery, []);
          }}
          className="text-blue-600 hover:text-red-500"
        >
          ✕
        </button>
      </div>
    ))}
  </div>
)}
      <div className="w-full m-0 mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row gap-2">


          {/* Right Side - Product List */}
          <div className="flex-1">
            {loading && <Loader />}

            {filteredProducts?.length > 0 ? (
              <div className=" grid
                grid-cols-1        
                md:grid-cols-2     
                lg:grid-cols-4
                xl:grid-cols-4
                2xl:grid-cols-5   
                gap-2 sm:gap-3 md:gap-2 
              ">
                {filteredProducts.map((product) => (
                  <div
                    key={product.product_id}
                    onClick={() => navigateToProductDetails(product)}
                    className="p-3 bg-bme_white rounded-xl shadow-sm hover:shadow-lg 
               transition-all duration-300 border border-gray-100 h-[390px]
               flex flex-col cursor-pointer 
                w-full mx-auto"
                  >
                    {/* IMAGE – 60% */}
                    <div className="w-full h-[55%] mb-2">
                      <div className="w-full h-full bg-white rounded-lg overflow-hidden 
                                      flex items-center justify-center">
                        {loading ? (
                          <div className="w-full h-full bg-gray-200 animate-pulse rounded"></div>
                        ) : productImageUrls[product.product_id] ? (
                          <img
                            src={productImageUrls[product.product_id]}
                            alt={product.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center 
                                          justify-center text-gray-400 rounded">
                            No Image
                          </div>
                        )}
                      </div>
                    </div>
                    {/* DETAILS – 40% */}
                    <div className="flex flex-col h-[45%]">
                      {/* TITLE */}
                      <h4 className="text-[13px] font-semibold text-gray-800 mb-1
                        line-clamp-2 leading-[18px] min-h-[36px]">
                        <SearchQueryHighlighter
                          text={product.title}
                          query={searchQuery}
                          className="text-[13px]"
                          nonHighlightClass="text-[13px]"
                        />
                      </h4>
                      {/* PRICE + CONTACT */}
                      <div className="flex items-center justify-between mb-2">
                        {product?.price ? (
                          <div
                            className={`flex items-center gap-1 ${
                              isProductOwner(product.company_id)
                                ? "opacity-50 cursor-not-allowed"
                                : ""
                            }`}
                          >
                            <span className="text-[16px] font-semibold text-black">₹</span>
                            <span className="text-black font-semibold text-[16px]">
                              {product.price}
                            </span>
                          </div>
                        ) : (
                          <span
                            className={`text-[11px] px-4 border rounded-3xl p-2 font-medium
                              ${
                                isProductOwner(product.company_id)
                                  ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                  : "text-bme_blue border-blue cursor-pointer"
                              }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isProductOwner(product.company_id)) {
                                getContactDetails(product?.company_id);
                              }
                            }}
                          >
                            Get Price
                          </span>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isProductOwner(product.company_id)) {
                              getContactDetails(product?.company_id);
                            }
                          }}
                          className={`
                            flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md transition
                            ${
                              isProductOwner(product.company_id)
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
                            text={product.description}
                            query={searchQuery}
                            className="text-[11px] font-normal"
                            nonHighlightClass="text-[11px] font-normal"
                          />
                        </p>
                      </div>


                      {/* COMPANY + VIEW MORE */}
                      <div className="flex flex-col gap-1 mt-auto">
                        <hr />
                        <div
                          className="flex items-center gap-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateToCompanyDetails(product);
                          }}
                        >
                          <SearchQueryHighlighter
                            // maxLength={35}
                            text={product?.company_name}
                            query={searchQuery}
                            className="text-[11px] font-semibold text-gray-800 hover:text-[#075cab] line-clamp-1"
                            nonHighlightClass="text-[11px] hover:text-[#075cab] line-clamp-1"
                          />
                        </div>
                        {!isAdmin && !isProductOwner(product.company_id) && (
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
                        {(isAdmin || isProductOwner(product.company_id)) && (
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditPress(product.product_id);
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

                  </div>
                ))}

              </div>
            ) : (
              !loading && !searchQuery && (
                <div className="bg-white rounded-xl p-8 text-center min-h-[calc(100vh-64px)] shadow-sm border border-gray-100">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                    <FaSearch className="text-xl" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                  <p className="text-text_grey">Try adjusting your search or filter criteria</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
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

      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">

          <div className="bg-white text-gray-800 w-full max-w-md rounded-xl shadow-lg p-4">


            {/* MODAL HEADER */}
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">All Categories</h3>
              <button
                onClick={() => {
                  setSelectedCategories([cat]);
                  handleSearchResults(searchQuery, [cat]);
                  setCategoryModalOpen(false);
                }}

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

            {/* CLEAR */}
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

      <div
        ref={loadMoreRef}
        className="min-h-[80px] flex justify-center items-center"
      >
        {isFetchingMore ? <Loader /> : null}
      </div>

      {/* console.log("COMPANY FULL DATA 👉", product); */}


      <CustomToastContainer />
    </div>
  );
};

export default ProductList;
