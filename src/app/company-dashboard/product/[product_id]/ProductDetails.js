'use client';
import React, { useContext, useEffect, useLayoutEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import { FaEdit, FaExclamationTriangle, FaFilePdf, FaRupeeSign, FaShareSquare, FaShoppingCart } from "react-icons/fa";
import { AuthContext } from "@/app/context/AuthContext";
import { TiInfo } from "react-icons/ti";
import { ImCross } from "react-icons/im";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import { MdContactPhone, MdDelete } from "react-icons/md";
import LoaderButton from "@/app/components/LoaderButton";
import Disclaimer from "@/app/components/Desclimer/Desclimer";
import ImageZoomModal from "@/app/utils/ImageZoomModal";
import { FaArrowLeft, FaCheck, FaDownload, FaPhone, FaPlay } from "react-icons/fa6";

const ProductDetails = () => {
  const router = useRouter();
  const params = useParams()
  const product_id = params.product_id
  const [imageUrls, setImageUrls] = useState([]);
  const [relatedProductsImageUrls, setRelatedProductsImageUrls] = useState([]);
  const [filteredRelatedProducts, setFilteredRelatedProducts] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedProductLoading, setRelatedProductLoading] = useState(false);

  const [product, setProduct] = useState([])

  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const { user } = useContext(AuthContext)
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const user_id = user?.user_id ? user?.user_id : user?.company_id
  const user_type = user?.user_type

  const [contactDetails, setContactDetails] = useState([])
  const [openDiv, setOpenDiv] = useState(false)

  //  read more //
  const [isExpanded, setIsExpanded] = useState(false);
  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const getPreviewText = (text) => {
    const words = text?.split(" ");
    return words?.slice(0, 50)?.join(" ");
  };
  const urlPattern = /https?:\/\/[^\s]+/;

  const fetchproduct = async (product_id) => {
    setLoading(true);
    try {
      let product = [];
      const res = await apiClient.post("/getProduct", { command: "getProduct", product_id });

      if (res.data.status === "success") {
        product = res.data.response;
      } else {
        product = []
      }
      setProduct(product)
      fetchImageUrls(product);
    } catch (error) {
      console.error("Error fetching product data:", error);
      return [];
    } finally {
      // setLoading(false);
    }
  };

  useEffect(() => {
    fetchproduct(product_id)
  }, [])
const fetchRelatedProducts = async (product) => {
  if (lastEvaluatedKey) {
    setIsFetchingMore(true);
  } else {
    setRelatedProductLoading(true);
    // Clear existing products when starting a new fetch
    setFilteredRelatedProducts([]);
  }

  try {
    const res = await apiClient.post("/getRelatedProductsByProductId", {
      command: "getRelatedProductsByProductId",
      product_id: product?.product_id,
      limit: 8,
      lastEvaluatedKey,
    });
    
    const productData = res.data.response || [];
    const sortedproducts = productData.sort((a, b) => {
      return new Date(b.created_at) - new Date(a.created_at);
    });

    // Only append when loading more, otherwise replace
    if (lastEvaluatedKey) {
      setFilteredRelatedProducts((prev) => ([...prev, ...sortedproducts]));
    } else {
      setFilteredRelatedProducts(sortedproducts);
    }
    
    setLastEvaluatedKey(res.data?.lastEvaluatedKey ? res.data?.lastEvaluatedKey : null);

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
            }
          } catch (error) {
            console.error("Error fetching image URL:", error);
          }
        }
      })
    );
    
    // Set all image URLs at once after Promise.all
    setRelatedProductsImageUrls((prev) => ({ ...prev, ...urlsObject }));

  } catch (error) {
    console.error("Error fetching products:", error);
  } finally {
    setIsFetchingMore(false);
    setRelatedProductLoading(false);
  }
};

  const fetchImageUrls = async (product) => {
    // setLoading(true);
    const fileKeys = [...(product.images || []), ...(product.videos || []), ...(product.files || [])];
    try {

      const urls = await Promise.all(
        fileKeys.map(async (key) => {
          try {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key,
            });
            return res.data || key;
          } catch (error) {
            console.error("Error fetching media URL:", error);
            return key;
          }
        })
      );
      setImageUrls(urls);
      setSelectedMedia(urls[0] || null);
      fetchRelatedProducts(product);
    } catch (error) {
      console.error("Error fetching image URLs:", error);
      setImageUrls([]);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    let timeout;
    const handleScroll = () => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (
          !isFetchingMore &&
          lastEvaluatedKey &&
          window.innerHeight + document.documentElement.scrollTop + 500 >=
          document.documentElement.offsetHeight
        ) {
          fetchRelatedProducts(product);
        }
      }, 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey]);


  const SharePost = ({ item }) => {
    const postUrl = `${window.location.origin}/product/${item?.company_id}/${item?.product_id}`;

    return (
      <div className="flex space-x-2 items-center justify-center">
        <FaShareSquare
          onClick={() => {
            navigator.clipboard.writeText(postUrl).then(() => {
              toast.info("Link copied to clipboard!"); // Toast notification
            }).catch((error) => {
              console.error("Failed to copy link: ", error);
            });
          }}
          className="text-text_grey cursor-pointer w-5 h-5"
        />
           <LinkedinShareButton url={postUrl} title={item?.title}>
          <LinkedinIcon size={22} round />
        </LinkedinShareButton>
            <FacebookShareButton url={postUrl} quote={item?.title}>
          <FacebookIcon size={22} round />
        </FacebookShareButton>
        <WhatsappShareButton url={postUrl} title={item?.title}>
          <WhatsappIcon size={20} round />
        </WhatsappShareButton>

  
        <TwitterShareButton url={postUrl} title={item?.title}>
          <TwitterIcon size={22} round />
        </TwitterShareButton>
     
      </div>
    );
  };

  const navigateToCompanyDetails = (company_id) => {

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/company/${company_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/company/${company_id}`)
      } else {
        return router.push(`/admin-dashboard/company/${company_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const navigateToProductDetails = (product_id) => {
    if (user_type) {
 
      if (user_type === 'users') {
        return router.push(`/user-dashboard/product/${product_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/product/${product_id}`)
      } else {
        return router.push(`/admin-dashboard/product/${product_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const navigateToAllProducts = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/product`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/product`)
      } else {
        return router.push(`/admin-dashboard/product`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const getContactDetails = async (company_id) => {
    if (!user_id) {
      return window.location.href = 'https://bmebharat.com/login';
    }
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

  // modal thing
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  useLayoutEffect(() => {
    if (isModalOpen) {
      // Save the current scroll position
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Restore the scroll position
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
  }, [isModalOpen]);
      const openModal = (imageUrl, fileKey) => {
    setModalImage(imageUrl); // or any image URL you want to preview
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
  };


  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    return '/assets/images/product-defaultImage.webp'
  };

  if (loading) return <Loader />;

  if (!loading && product?.length === 0) {
    return (
      <div className='flex flex-col justify-center items-center h-[85vh]'>
        <div className="text-center py-3 text-h1 text-text_grey">Product not found😓</div>
        <button className="w-fit py-2 px-4 bg-bme_blue text-white rounded-3xl" onClick={() => navigateToAllProducts()}>All products</button>
      </div>
    )
  }

  return (
<div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-white dark:bg-gray-900 transition-colors duration-300">
  {/* Main Product Section */}
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
    
    {/* Media Gallery - Enhanced */}
    <div className="space-y-4">
      {/* Main Media Display */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors duration-300">
        <div className="aspect-square flex items-center justify-center p-4">
          {selectedMedia?.endsWith(".pdf") ? (
            <div className="text-center p-8">
              <FaFilePdf className="w-20 h-20 text-red-500 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-4">Product Brochure</p>
              <a
                href={selectedMedia}
                download="brochure.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors"
              >
                <FaDownload />
                Download PDF
              </a>
            </div>
          ) : selectedMedia?.endsWith(".mp4") ? (
            <video 
              src={selectedMedia} 
              autoPlay 
              muted 
              controls 
              controlsList="nodownload"
              className="w-full h-full object-contain"
              onError={(e) => {
                console.error("Video failed to load:", e.target.error);
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <img 
              src={selectedMedia} 
              alt="Selected product" 
              onClick={() => openModal(selectedMedia)}
              className="w-full h-full object-contain cursor-zoom-in"
              onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'}
            />
          )}
        </div>
      </div>

      {/* Thumbnail Gallery */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {imageUrls.map((media, index) => (
          <button
            key={index}
            onClick={() => setSelectedMedia(media)}
            className={`flex-shrink-0 w-20 h-20 rounded-lg border-2 overflow-hidden transition-all ${
              selectedMedia === media 
                ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800' 
                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
            }`}
          >
            {media.endsWith(".pdf") ? (
              <div className="w-full h-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center transition-colors duration-300">
                <FaFilePdf className="w-6 h-6 text-red-500" />
              </div>
            ) : media.endsWith(".mp4") ? (
              <div className="w-full h-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center relative transition-colors duration-300">
                <FaPlay className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </div>
            ) : (
              <img 
                src={media} 
                alt={`Thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'}
              />
            )}
          </button>
        ))}
      </div>
    </div>

    {/* Product Information - Enhanced */}
<div className="space-y-6">
  {/* Company Header */}
  <div className="flex items-start justify-between">
    <div 
      className="cursor-pointer group"
      onClick={() => navigateToCompanyDetails(product?.company_id)}
    >
      <div className="flex items-center gap-3 mb-2">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {product?.company_name || "N/A"}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{product?.company_category}</p>
        </div>
      </div>
    </div>
    <SharePost item={product} />
  </div>

  {/* Product Title & Category - Now on same line */}
  <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
    <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
      {product?.title}
    </h1>
    <div className="inline-flex items-center gap-2 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full self-start transition-colors duration-300">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {product?.category}
      </span>
    </div>
  </div>

  {/* Description with Expandable */}
  <div className="prose prose-gray max-w-none">
    <div className={`text-gray-600 dark:text-gray-400 leading-relaxed ${
      !isExpanded ? 'line-clamp-3' : ''
    }`}>
      {product?.description?.split(" ").map((word, index) => {
        if (urlPattern.test(word)) {
          return (
            <a
              key={index}
              href={word}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {word}{" "}
            </a>
          );
        }
        return word + " ";
      })}
    </div>
    {product?.description && (
      <button
        onClick={toggleExpand}
        className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm mt-2"
      >
        {isExpanded ? "Show less" : "Read more"}
      </button>
    )}
  </div>
      {/* Specifications Table */}
<div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-300">
  <div className="flex items-center gap-3 mb-6">
    <div className="w-1.5 h-6 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full shadow-sm"></div>
    <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
      Specifications
    </h3>
  </div>
  
  {Object.keys(product?.specifications || {}).length > 0 ? (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {Object.entries(product?.specifications || {})
        .sort(([a], [b]) => {
          const preferredOrder = [
            "brand", "model_name", "application", "operation_mode", "types",
            "weight", "dimensions", "power_supply", "certifications",
            "warranty", "country_of_origin", "package_contents", 
            "regulatory_and_compliance", "after_sales_service"
          ];
          return preferredOrder.indexOf(a) - preferredOrder.indexOf(b);
        })
        .filter(([_, value]) => value)
        .map(([key, value]) => (
          <div key={key} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200 hover:shadow-sm border border-gray-100 dark:border-gray-600">
            <div className="flex-1">
              <dt className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">
                {key.replace(/_/g, " ")}
              </dt>
              <dd className="text-base font-semibold text-gray-900 dark:text-white">
                {value}
              </dd>
            </div>
          </div>
        ))}
    </div>
  ) : (
    <div className="text-center py-8">
      <div className="text-gray-300 dark:text-gray-600 mb-2">
        <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <p className="text-gray-400 dark:text-gray-500 font-medium">No specifications available</p>
    </div>
  )}
</div>




      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 pt-4">
        {imageUrls.some(media => media.endsWith('.pdf')) && (
          <a
            href={imageUrls.find(media => media.endsWith('.pdf'))}
            download="brochure.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            <FaFilePdf />
            Download Brochure
          </a>
        )}
{product?.company_id !== user_id && (
  <button
    onClick={() => getContactDetails(product?.company_id)}
    className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 text-[#075acb] dark:text-blue-400 border border-[#075acb] dark:border-blue-400 rounded-lg hover:bg-[#075acb] dark:hover:bg-blue-600 hover:text-white dark:hover:text-white transition-all duration-300 font-medium shadow-md hover:shadow-lg"
  >
    <FaPhone style={{ color: '#075acb' }} className="hover:text-white transition-colors duration-300 dark:text-blue-400" />
    Contact Supplier
  </button>
)}
      </div>

 
    </div>





  </div>

<div className="bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl p-6 mb-6 shadow-lg transition-colors duration-300">
  {/* Disclaimer Header with Icon */}
  <div className="flex items-center mb-4 pb-3 border-b border-gray-200 dark:border-gray-600">
    <svg className="w-5 h-5 text-amber-500 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Important Disclaimer</h3>
  </div>

  {/* Disclaimer Content */}
  <span className="space-y-3">
    {[
      "All transactions, negotiations, and communications between buyers and sellers are conducted independently without BME Bharat's involvement",
      "BME Bharat does not guarantee the quality, performance, authenticity, or availability of any products or services listed on the platform",
      "The platform is not responsible for any disputes related to product guarantee, warranty, delivery, returns, or servicing",
      "Users are advised to verify all company details, certifications, and product claims before making any purchase or entering into agreements",
      "BME Bharat does not endorse or certify any of the listed companies or their offerings unless explicitly stated",
      "By using the platform, users agree that BME Bharat shall be held harmless in case of any disagreements, misunderstandings, or damages arising from user interactions"
    ].map((item, index) => (
      <span key={index} className="flex items-start transition-all duration-200 group cursor-pointer">
        <svg className="w-4 h-4 mt-0.5 mr-3 text-gray-500 dark:text-gray-400 group-hover:text-[#075acb] dark:group-hover:text-blue-400 flex-shrink-0 transition-colors duration-200" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-200">{item}</p>
      </span>
    ))}
  </span>
</div>

  {/* Related Products Section */}
<div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 transition-colors duration-300">
  <div className="flex items-center justify-between mb-6">
    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Related Products</h2>
    {filteredRelatedProducts?.length > 4 && (
      <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
        View all
      </button>
    )}
  </div>

  {relatedProductLoading ? (
    <div className="flex justify-center py-12">
      <Loader />
    </div>
  ) : filteredRelatedProducts?.length > 0 ? (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {filteredRelatedProducts.map((product) => (
        <div
          key={product.product_id}
          onClick={() => navigateToProductDetails(product.product_id)}
          className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full"
        >
          {/* Image Section - Fixed Height */}
          <div className="aspect-square bg-gray-50 dark:bg-gray-700 p-4 flex items-center justify-center transition-colors duration-300">
            <img
              src={relatedProductsImageUrls[product.product_id] || setDefaultImage(product?.images[0])}
              alt={product?.title}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 max-h-48"
              onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'}
            />
          </div>
          
          {/* Content Section - Fixed Height with consistent spacing */}
          <div className="p-4 flex flex-col flex-1">
            {/* Company Info - Company name above category */}
            <div 
              onClick={(e) => {
                e.stopPropagation();
                navigateToCompanyDetails(product?.company_id);
              }}
              className="cursor-pointer mb-3"
            >
              <p className="font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate text-sm mb-1">
                {product?.company_name}
              </p>
              <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full inline-block truncate max-w-full transition-colors duration-300">
                {product?.company_category}
              </span>
            </div>
            
            {/* Product Title - Single Line Truncated */}
            <h3 className="font-bold text-gray-900 dark:text-white mb-2 truncate text-base">
              {product?.title}
            </h3>
            
            {/* Category - Single Line */}
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 truncate">
              {product.category}
            </p>
            
            {/* Price and Actions - Fixed at bottom */}
            <div className="flex items-center justify-between mt-auto">
              {product?.status === "Available" ? (
                product?.price ? (
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    ₹{product.price}
                  </span>
                ) : (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      getContactDetails(product?.company_id);
                    }}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm truncate"
                  >
                    Contact for Price
                  </button>
                )
              ) : (
                <span className="text-red-600 dark:text-red-400 font-medium text-sm truncate">
                  {product.status}
                </span>
              )}
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigateToProductDetails(product.product_id);
                }}
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm whitespace-nowrap"
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="text-center py-12">
      <p className="text-gray-500 dark:text-gray-400 text-lg">No related products found</p>
    </div>
  )}

  {lastEvaluatedKey && isFetchingMore && (
    <div className="text-center mt-8">
      <LoaderButton />
      <p className="text-gray-500 dark:text-gray-400 mt-2">Loading more products...</p>
    </div>
  )}
</div>

  {/* Navigation */}
  <div className="flex justify-center mt-8">
    <button
      onClick={() => router.back()}
      className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
    >
      <FaArrowLeft />
      Back to Previous
    </button>
  </div>

  {/* Modals */}
  {isModalOpen && (
    <ImageZoomModal
      imageUrl={modalImage}
      isOpen={isModalOpen}
      onClose={closeModal}
    />
  )}

  {/* Contact Details Modal */}
  {openDiv && user_id !== contactDetails.target_user_id && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 relative transition-colors duration-300">
        <button
          onClick={() => setOpenDiv(false)}
          className="absolute top-4 right-4 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
        >
          <ImCross className="w-5 h-5" />
        </button>
        
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaCheck className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">{contactDetails?.successMessage}</p>
        </div>

        {contactDetails.target_user_phone_number && (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 transition-colors duration-300">
            <div className="text-center mb-4">
              <h4 className="font-semibold text-gray-900 dark:text-white">{contactDetails.target_user_name}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">{contactDetails?.target_user_category}</p>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg transition-colors duration-300">
              <span className="text-gray-700 dark:text-gray-300">Contact Number:</span>
              <a
                href={`tel:${contactDetails?.target_user_phone_number}`}
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold"
              >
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
  );
};

export default ProductDetails;
