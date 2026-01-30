'use client';
import dynamic from "next/dynamic";
import React, { useContext, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import { FaEdit, FaFilePdf, FaRupeeSign, FaShareSquare, FaShoppingCart } from "react-icons/fa";
import { AuthContext } from "@/app/context/AuthContext";
import { TiInfo } from "react-icons/ti";
import { ImCross } from "react-icons/im";
import { Swiper, SwiperSlide } from "swiper/react";
import { IoPaperPlaneSharp } from "react-icons/io5";

import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import { MdContactPhone, MdDelete } from "react-icons/md";
import LoaderButton from "@/app/components/LoaderButton";
import Disclaimer from "@/app/components/Desclimer/Desclimer";
import axios from "axios";
import ImagePreviewModal from "@/app/utils/ImagePreviewModal";
import Image from "next/image";
import { useSearchParams } from "next/navigation";


// 👇 ADD THIS HERE (component ki paina)
const imageCache = new Map();

const getSignedUrl = async (key) => {
  if (!key) return null;

  if (imageCache.has(key)) {
    return imageCache.get(key);
  }

  const res = await apiClient.post(
    process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
    {
      command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
      key,
    }
  );

  const url = res.data;
  imageCache.set(key, url);
  return url;
};


const ServiceDetails = () => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("sid");
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryDescription, setEnquiryDescription] = useState('');
  const [enquiryFile, setEnquiryFile] = useState(null);
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [imageUrls, setImageUrls] = useState([]);
  const [relatedServicesImageUrls, setRelatedServicesImageUrls] = useState([]);
  const [filteredRelatedServices, setFilteredRelatedServices] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedServiceLoading, setRelatedServiceLoading] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [appliedServices, setAppliedServices] = useState([]);
  const { user } = useContext(AuthContext);
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');

  const [service, setService] = useState([]);

  const isImageFile = (url = "") =>
  /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(url);

const isVideoFile = (url = "") =>
  /\.(mp4|webm|mov)$/i.test(url);

const isPdfFile = (url = "") =>
  /\.pdf$/i.test(url);

const mediaForSlides = imageUrls.filter(
  (url) => isImageFile(url) || isVideoFile(url)
);



  

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }


  useEffect(() => {
    if (isModalOpen) {
      // Save the current scroll position
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
    } else {
      // Restore the scroll position
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
  }, [isModalOpen]);
  const user_id = user?.user_id ? user?.user_id : user?.company_id;
  const user_type = user?.user_type;
  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const getPreviewText = (text) => {
    const words = text?.split(" ");
    return words?.slice(0, 50)?.join(" ");
  };
  const urlPattern = /https?:\/\/[^\s]+/;

  const submitEnquiry = async () => {
    if (!enquiryDescription.trim()) {
      toast.error("Please enter a description for your enquiry");
      return;
    }

    setIsSubmittingEnquiry(true);
    let enquiryFileKey = ''

    if (enquiryFile) {
      enquiryFileKey = await uploadFile(enquiryFile)
    }

    try {
      const payload = {
        command: "enquireService",
        company_id: service.company_id,
        user_id: user_id,
        service_id: service.service_id,
        enquiry_fileKey: enquiryFileKey,
        enquiry_description: enquiryDescription
      }


      const res = await apiClient.post("/enquireService", payload);

      if (res.data.status === "success") {
        setAppliedServices((prev) => [...prev, service.service_id]);
        toast.success(res.data.status_message);
        setIsEnquiryModalOpen(false);
        setEnquiryDescription('');
        setEnquiryFile(null);
      } else {
        toast.error(res.data.errorMessage);
      }
    } catch (error) {
      console.error("Error submitting enquiry:", error);
      toast.error("Error submitting enquiry");
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

  const handleRevoke = async (service) => {
    const userConfirmed = window.confirm("Are you sure you want to revoke this service? ");
    if (!userConfirmed) return;
    try {
      const response = await apiClient.post(
        '/revokeEnquiry',
        {
          command: 'revokeEnquiry',
          user_id: user_id,
          service_id: service.service_id,
        }
      );
      if (response.data.status === 'success') {
        setAppliedServices((prevServices) =>
          prevServices.filter((service_id) => service_id !== service.service_id)
        );
        toast.success('Enquiry Revoked. The enquiry has been successfully revoked!');
      } else {
        toast.error(`Failed to revoke service: ${response.data.status_message}`);
      }
    } catch (error) {
      toast.error(`Error revoking service: ${error.message}`);
    }
  };

  const fetchRelatedServices = async (service, isLoadMore = true) => {
     if (!isLoadMore) {
    setFilteredRelatedServices([]);      // ✅ reset
    setLastEvaluatedKey(null);           // ✅ reset pagination
  }
    if (lastEvaluatedKey) {
      setIsFetchingMore(true);
    } else {
      setRelatedServiceLoading(true);
    }

    try {
      const res = await apiClient.post("/getRelatedServicesByServiceId", {
        command: "getRelatedServicesByServiceId",
        service_id: service?.service_id,
        limit: 8,
        lastEvaluatedKey,
      });
      const serviceData = res.data.response || [];
      const sortedservices = serviceData.sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
      });
      setFilteredRelatedServices(prev => {
  const combined = isLoadMore ? [...prev, ...sortedservices] : sortedservices;

  return Array.from(
    new Map(combined.map(item => [item.service_id, item])).values()
  );
});


      setLastEvaluatedKey(res.data?.lastEvaluatedKey ? res.data?.lastEvaluatedKey : null);

      const urlsObject = {};

      await Promise.all(
        serviceData.map(async (service) => {
          if (service?.images[0]) {
            const img_url = await getSignedUrl(service.images[0]); // ✅
            if (img_url) {
              urlsObject[service.service_id] = img_url;
            }
          }
        })
      );

      setRelatedServicesImageUrls((prev) => ({ ...prev, ...urlsObject }));

    } catch (error) {
      console.error("Error fetching services:", error);
    } finally {
      setIsFetchingMore(false);
      setRelatedServiceLoading(false);
    }
  };

  const fetchservice = async (service_id) => {
    setLoading(true);
    try {
      let service = [];
      let image_url = ''
      const res = await apiClient.post("/getService", { command: "getService", service_id });

      if (res.data.status === "success") {
        service = res.data.response;
      } else {
        service = []
      }
      setService(service);
      fetchImageUrls(service)
    } catch (error) {
      console.error("Error fetching service data:", error);

    }
  };

    useEffect(() => {
    if (serviceId) {
      fetchservice(serviceId);
    }
  }, [serviceId]);
  


  const fetchImageUrls = async (service) => {
    setLoading(true);
    const fileKeys = [...(service.images || []), ...(service.videos || []), ...(service.files || [])];
    const urls = await Promise.all(
  fileKeys.map(async (key) => {
    try {
      return await getSignedUrl(key); // ✅ USE CACHE
    } catch (error) {
      return key;
    }
  })
);

  const firstValidMedia = urls.find(
  (url) => isImageFile(url) || isVideoFile(url)
);
    setImageUrls(urls);
    fetchRelatedServices(service);
    setSelectedMedia(firstValidMedia || null);
    setLoading(false);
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
          fetchRelatedServices(service);
        }
      }, 100);
    };

    window.addEventListener('scroll', handleScroll,{ passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey]);

  const SharePost = ({ item }) => {
    const postUrl = `${window.location.origin}/service/${service?.company_id}/${service?.service_id}/${service?.title}`;
    return (
      <div className="flex space-x-2 items-center justify-center">
        <FaShareSquare
          onClick={() => {
            navigator.clipboard.writeText(postUrl).then(() => {
              toast.info("Link copied to clipboard!");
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

  const slug = slugify(company.company_name);

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/company/${slug}`);
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/company/${slug}`);
      } else {
        return router.push(`/admin-dashboard/company/${slug}`);
      }
    }
    return window.location.href = 'https://bmebharat.com/login';;
  };

  const imageOnlyUrls = imageUrls.filter(isImageFile);


  const navigateToRelatedService = (service) => {
  if (!service?.service_id) return;

  const slug = service.title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

  let url = "";

  if (user_type === "users") {
    url = `/user-dashboard/service/${slug}?sid=${service.service_id}`;
  } else if (user_type === "company") {
    url = `/company-dashboard/service/${slug}?sid=${service.service_id}`;
  } else {
    url = `/admin-dashboard/service/${slug}?sid=${service.service_id}`;
  }

  // ✅ SAME TAB (SPA) — TradeIndia style
  router.push(url);
};
  const navigateToAllServices = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/service`);
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/service`);
      } else {
        return router.push(`/admin-dashboard/service`);
      }
    }
    return window.location.href = 'https://bmebharat.com/login';;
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
        const contactDetails = res.data.response || [];
        setContactDetails(contactDetails)
        setOpenDiv(true)
      } else {
        setContactDetails([])
        setOpenDiv(false)
      }

    } catch (error) {
      console.error("Error fetching products:", error);
    }
  }

  const uploadFile = async (file) => {
    if (!file) {
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size exceeds 5MB limit.");
      return;
    }
    const fileSize = file.size
    const fileType = file.type
    try {
      const res = await apiClient.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        headers: {
          'Content-Type': fileType,
          'Content-Length': fileSize
        },
      });
      if (res.data.status === "success") {
        let url = res.data.url
        const uploadFile = await axios.put(url, file, {
          headers: {
            "Content-Type": fileType
          }
        })
        if (uploadFile.status === 200) {
          return res.data.fileKey
        }
      } else {
        toast.error(res.data.errorMessage)
      }
      return ''
    } catch (error) {
      toast.error('An error occurred during file upload.');
      throw error;
    }
  };

  if (loading) return <Loader />;

  if (service?.length === 0) {
    return (
      <div className='flex flex-col justify-center items-center h-[85vh]'>
        <div className="text-center py-3 text-h1 text-text_grey">Service not found😓</div>
        <button className="w-fit py-2 px-4 bg-bme_blue text-white rounded-3xl" onClick={() => navigateToAllServices()}>All services</button>
      </div>
    );
  }

  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/service-defaultImage.webp";
  };

  // modal thing


  const openModal = (imageUrl, fileKey) => {
    if (!isImageFile(imageUrl)) return;
    setModalImage(imageUrl); // or any image URL you want to preview
    setModalOpen(true);
  };

  const enquireService = async (service) => {
    if (!user) {
      toast.error("Please log in to apply for the service.");
      return;
    }
    setIsEnquiryModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
  };

  return (
     <div className="min-h-screen flex flex-col">
       <div className="flex-1 max-w-full flex flex-col gap-2 p-2 md:p-4 overscroll-none">
    <div
      className="
        mx-auto
        bg-bme_white
        rounded-2xl
        shadow-lg
        border
        p-4 md:p-6
        flex flex-col gap-6
        w-full max-w-[1800px]
        min-h-[calc(100vh-64px)]
        relative
      "
    >
            <div className="mx-auto w-full md:flex md:gap-2 relative min-h-full">

            {/* Left: Image & Media Gallery */}
            <div className="md:w-[40%] w-full flex flex-col md:flex-row justify-center sticky top-20 self-start items-start gap-4">
              <div className="flex-col justify-center items-center gap-4 hidden md:flex">
                {mediaForSlides.map((media, index) => (
                  <div
                    key={index}
                    className={`w-14 h-14 border rounded-md overflow-hidden cursor-pointer ${selectedMedia === media ? "border-blue-500" : "border-none"
                      }`}
                    onClick={() => setSelectedMedia(media)}
                  >
                    {media.endsWith(".mp4") ? (
                      <video src={media} className="w-full h-full object-contain"
                        controlsList="nodownload"
                        onContextMenu={(e) => e.preventDefault()}
                        onError={(e) => {
                          console.error("Video failed to load:", e.target.error);
                          e.target.style.display = "none";
                        }} />
                    ) : media.endsWith(".pdf") ? (
                      null
                    ) : (
                      <Image
                        src={media} alt={`Thumbnail ${index}`} 
                        width={56}
                        height={56} 
                        onContextMenu={(e) => e.preventDefault()} 
                        className="w-full h-full object-contain" 
                      />
                    )}
                  </div>
                ))}
              </div>
    
              <div className="w-full bg-bme_white flex items-center justify-center bme-card-border rounded-md overflow-hidden">
                <div className="block sm:hidden w-full h-[300px]">
                  <Swiper
                    modules={[Pagination]}
                    pagination={{ clickable: true }}
                    spaceBetween={10}
                    slidesPerView={1}
                    className="w-full h-full"
                  >
                    {mediaForSlides.map((media, index) => (
                      <SwiperSlide key={index} className="outline-none focus:outline-none">
                        {media.endsWith(".pdf") ? (
                          <a
                            href={media}
                            download="brochure.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full h-full flex flex-col gap-2 p-5 items-center justify-center "
                          >
                            <span className="text-sm text-text_grey font-bold"><FaFilePdf className="w-10 h-10" /></span>
                            <span className="text-sm text-text_grey font-bold">Brochure</span>
                          </a>
                        ) : media.endsWith(".mp4") ? (
                          <video src={media} autoPlay muted controls className="w-full h-full object-contain"
                            controlsList="nodownload"
                            onContextMenu={(e) => e.preventDefault()}
    
                            onError={(e) => {
                              console.error("Video failed to load:", e.target.error);
                              e.target.style.display = "none";
                            }} />
                        ) : (
                          <div className="relative w-full h-full">
                            <Image
                              src={media || "/assets/images/service-defaultImage.webp"}
                              alt={`Media ${index}`}
                              fill
                              sizes="100vw"
                              className="object-contain"
                              priority={index === 0}  
                              loading={index === 0 ? "eager" : "lazy"}
                              onContextMenu={(e) => e.preventDefault()}
                              onClick={() => openModal(media)}
                            />
                          </div>
                        )}
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>
    
                <div className="hidden sm:flex w-full h-[400px]">
                  {selectedMedia?.endsWith(".pdf") ? (
                    <a
                      href={selectedMedia}
                      download="brochure.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-full flex flex-col gap-2 p-5 items-center justify-center"
                    >
                      <span className="text-sm text-text_grey font-bold"><FaFilePdf className="w-10 h-10" /></span>
                      <span className="text-sm text-text_grey font-bold">Brochure</span>
                    </a>
                  ) : selectedMedia?.endsWith(".mp4") ? (
                    <video src={selectedMedia} autoPlay muted controls onContextMenu={(e) => e.preventDefault()}
                      controlsList="nodownload" className="w-full h-full object-contain" onError={(e) => {
                        console.error("Video failed to load:", e.target.error);
                        e.target.style.display = "none";
                      }} />
                  ) : (
                    <Image
                      src={selectedMedia}
                      alt={service.title}  
                      width={400}
                      height={400}
                      priority={true}
                      onContextMenu={(e) => e.preventDefault()}
                      onClick={() => openModal(selectedMedia)} 
                      className="w-full h-full object-contain" 
                    />
                  )}
                </div>
              </div>
            </div>
    
            {/* Right: Service Details */}
            <div
              className="
                md:w-[60%]
                w-full
                bg-bme_white
                p-6
                rounded-lg
              "
            >
              <div className="flex justify-between items-center">
                <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => {
                  navigateToCompanyDetails(service);
                }}>
                  <h1 className="text-[28px] font-bold mb-2">{service.title} <span className="text-[20px]">({service.category})</span></h1>
    
                  <span className="hover:text-[#075cab] text-[14px]">{service.company_name || "N/A"} </span>
                  {/* <span className="text-sm text-text_grey -mt-1">{service?.company_category}</span> */}
                </div>
                <div className="relative group">
                      {/* Default Share Icon */}
                      <button className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                        <svg
                          className="w-5 h-5 text-gray-600 dark:text-gray-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                          />
                        </svg>
                      </button>
    
                      {/* Hidden SharePost Component that appears on hover */}
                      <div className="absolute right-0 top-full mt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                        <SharePost item={service} />
                      </div>
                    </div>
              </div>
              <hr className="border-0 h-[1px] bg-gray-300 my-4" />

              {service?.status === "Available" ? (
            <div className="flex gap-2 items-end my-2">
              <div className="flex items-center gap-2 my-4">
                <span className="text-2xl font-bold">Price:</span>

                {/* {service?.price && Number(service.price) > 0 ? (
  <div className="flex items-center gap-1">
    <span className="text-[20px] font-semibold text-black">₹</span>
    <span className="text-black font-semibold text-[20px]">
      {service.price}
    </span>
  </div>
) : (
  <span
    className="text-[14px] px-6 border border-blue rounded-3xl p-2 mt-1 font-medium text-bme_blue cursor-pointer"
    onClick={() => getContactDetails(service?.company_id)}
  >
    Get Price
  </span>
)} */}



              </div>
            </div>
          ) : service?.status === "Out of Stock" ||
            service?.status === "Discontinued" ? (
            <p className="text-red-500 font-semibold text-2xl">
              {service.status}
            </p>
          ) : null}
    
              {/* <div className="flex items-center gap-2 my-4">
  <span className="text-2xl font-bold">Price:</span>

  <span
    className="
      text-[14px]
      px-6
      border
      border-blue
      rounded-3xl
      p-2
      mt-1
      font-medium
      text-bme_blue
      cursor-pointer
    "
    onClick={() => getContactDetails(service.company_id)}
  >
    Get Price
  </span>
</div> */}

              {/* Specifications */}
    
              {service.specifications && service.specifications.warranty && (
    
    
                <div className="my-4">
                  <h3 className="font-semibold mb-2">Specifications:</h3>
                  <div className="overflow-hidden rounded-lg border border-gray-300">
                    <table className="w-full text-left border-collapse">
                      <tbody>
                        {Object.entries(service.specifications || {})
                          .sort(([a], [b]) => {
                            const preferredOrder = [
                              "brand", "model_name", "application", "operation_mode", "types",
                              "weight", "dimensions", "power_supply", "certifications",
                              "warranty", "country_of_origin", "package_contents", "regulatory_and_compliance", "after_sales_service"
                            ];
                            return preferredOrder.indexOf(a) - preferredOrder.indexOf(b);
                          })
                          .filter(([_, value]) => value)
                          .map(([key, value], index) => (
                            <tr key={key + value} className={index % 2 === 0 ? "bg-bme_white" : "bg-gray-100"}>
                              <td className="px-4 py-2 font-medium border border-gray-300 w-[200px] capitalize">
                                {key
                                  .replace(/_/g, " ")
                                  .replace(/\b\w/g, (char) => char.toUpperCase())}
                              </td>
                              <td className="px-4 py-2 border border-gray-300 ">
                                {value}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
    
              <div className="flex flex-col gap-4">

                <div className="flex justify-start items-center gap-2">
                                  {service.company_id != user_id && (
                  <button
                                  type="button"
                                  onClick={(e) => {
                                    getContactDetails(service.company_id)
                                  }}
                                  className="
                                
                                flex items-center justify-center gap-2
                                bg-[#006ca5]
                                text-white text-[18px] font-medium
                                px-6 py-2
                                rounded-md w-[190px]
                                hover:bg-[#064a8c]
                                transition
                              "
                                >
                                  Contact Supplier
                                </button>
                )}
                {(user_id != service.company_id) && (
                  appliedServices?.includes(service.service_id) ? (
                    <button
                      type="button"
                      className=" flex items-center justify-center gap-2
                  bg-[#006ca5]
                  text-white text-[18px] font-medium
                  px-6 py-2 w-[190px]
                  rounded-md
                  hover:bg-[#064a8c]
                  transition"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRevoke(service);
                      }}
                    >
                      Revoke enquiry
                    </button>
                  ) : (
                    <button
                      type="button"
                      className=" flex items-center justify-center gap-2
                  bg-white border border-[#006ca5]
                  text-[#006ca5] text-[18px] font-medium
                  px-6 py-2 w-[190px]
                  rounded-md
                  hover:text-white hover:bg-[#064a8c]
                  transition"
                      onClick={(e) => {
                        e.stopPropagation();
                        enquireService(service);
                      }}
                    >
                      Send Enquiry
                    </button>
                  )
                )}
                </div>
                <div>
                  {imageUrls.map((media) => (
                  media.endsWith('.pdf') ? (
                    <a
                      href={media}
                      download="brochure.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-fit flex flex-col gap-2 p-5 items-center justify-center"
                    >
                      <span className="text-sm text-text_grey font-bold"><FaFilePdf className="w-10 h-10" /></span>
                      <span className="text-sm text-text_grey font-bold">Brochure</span>
                    </a>
                  ) : (
                    null
                  )
                ))}
                </div>
                
              </div>
              <p style={{ whiteSpace: "pre-wrap" }} className="text-text_grey text-[16px] my-4">
                {isExpanded ? (
                  service?.description?.split(" ").map((word, index) => {
                    if (urlPattern.test(word)) {
                      return (
                        <a
                          key={index}
                          href={word}
                          className="cursor-pointer text-bme_blue underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {word}{" "}
                        </a>
                      );
                    }
                    return word + " ";
                  })
                ) : (
                  getPreviewText(service.description)?.split(" ").map((word, index) => {
                    if (urlPattern.test(word)) {
                      return (
                        <a
                          key={index}
                          href={word}
                          className="cursor-pointer text-bme_blue underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {word}{" "}
                        </a>
                      );
                    }
                    return word + " ";
                  })
                )}
    
                {!isExpanded && service?.description?.split(" ")?.length > 50 && (
                  <span onClick={toggleExpand} className="cursor-pointer text-bme_blue">
                    {" "}
                    .. Read more
                  </span>
                )}
    
                {/* {isExpanded && (
                  <span onClick={toggleExpand} className="cursor-pointer text-bme_blue">
                    {" "}
                    .. Read less
                  </span>
                )} */}
              </p>
              {isEnquiryModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                  <div className="bg-bme_white p-4 rounded-lg shadow-lg w-full max-w-md">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="custom-h1">Service Enquiry</h3>
                      <button
                        onClick={() => {
                          setIsEnquiryModalOpen(false);
                          setEnquiryDescription('');
                          setEnquiryFile(null);
                        }}
                        className="text-text_grey hover:text-text_grey"
                      >
                        <ImCross />
                      </button>
                    </div>
    
                    <div className="mb-4">
                      <label htmlFor="enquiryDescription" className="block text-text_grey mb-1">
                        Description *
                      </label>
                      <textarea
                        id="enquiryDescription"
                        value={enquiryDescription}
                        onChange={(e) => setEnquiryDescription(e.target.value)}
                        className="w-full px-3 py-2 bme-input border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={4}
                        placeholder="Describe your enquiry in detail..."
                        required
                      />
                    </div>
    
                    <div className="mb-4">
                      <label htmlFor="enquiryFile" className="block text-text_grey mb-1">
                        Attachment
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        id="enquiryFile"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            if (file.size > 5 * 1024 * 1024) {
                              toast.error("File size exceeds 5MB limit.");
                              e.target.value = ""; // clear input
                              setEnquiryFile(null);
                              return;
                            }
                            setEnquiryFile(file);
                          }
                        }}
                        className="w-full px-3 py-2 bme-input border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {enquiryFile && (
                        <p className="mt-1 text-sm text-text_grey">
                          Selected file: {enquiryFile.name}
                        </p>
                      )}
                    </div>
    
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setIsEnquiryModalOpen(false);
                          setEnquiryDescription('');
                          setEnquiryFile(null);
                        }}
                        className="px-4 py-2 custom-btn"
                        disabled={isSubmittingEnquiry}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={submitEnquiry}
                        className="px-4 py-2 custom-btn flex items-center justify-center"
                        disabled={isSubmittingEnquiry}
                      >
                        {isSubmittingEnquiry ? (
                          <>
                            <LoaderButton />
                            Submitting...
                          </>
                        ) : 'Submit Enquiry'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
              <div className="flex float-left">
                <Disclaimer />

              </div>
            </div>
          </div>
    
          {/* Related services */}
          <div className="bg-bme_white p-6 rounded-lg" >
            <div className="flex items-center justify-start mb-4">
              <h2 className="text-2xl font-semi-bold">Related services</h2>
            </div>
    
            {relatedServiceLoading && (
              <Loader />
            )}
    
            {filteredRelatedServices?.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 xl:grid-cols-6 gap-2">
                  {filteredRelatedServices?.map((service) => (
                    <div
                      key={service.service_id}
                      className="bg-bme_white bme-input rounded-lg dark:border  transition-transform duration-500 ease-in-out transform cursor-pointer border"
                      onClick={() => {
                        navigateToRelatedService(service);
                      }}
                    >
                     <Image
                        width={300}
                        height={200}
                        loading="lazy"
                        src={relatedServicesImageUrls[service.service_id] || setDefaultImage(service?.images[0])}
                        alt={service.title}
                        onContextMenu={(e) => e.preventDefault()}
                        className="w-full h-48 object-contain mb-4 p-2"
                      />
                      <div className="p-4">
                      <h4
                          className="
                            text-h1 
                            font-semibold 
                            line-clamp-2 
                            leading-snug mb-1
                            min-h-[2.6em] text-[13px]
                          "
                        >{service.title || "N/A"} </h4>
                        <div className="flex items-center justify-between mb-2">
                          {/* {service?.price ? (
                            <div className="flex items-center gap-1">
                              <span className="text-[16px] font-semibold text-black">₹</span>
                              <span className="text-black font-semibold text-[16px]">
                                {service.price}
                              </span>
                            </div>
                          ) : (
                            service?.company_id !== user_id && (
                              <span
                                className="text-[12px] px-4 border border-blue rounded-3xl p-1 font-medium text-bme_blue cursor-pointer"
                                onClick={() => getContactDetails(service?.company_id)}
                              >
                                Get Price
                              </span>
                            )
                          )} */}
                        </div>
                         <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => navigateToCompanyDetails(service)}>
                          <span className="
                            text-h1  
                            line-clamp-2 
                            leading-snug
                            min-h-[2.6em] text-[11px]
                          ">{service?.company_name}</span>
                        </div>
    
                        <button
                                              onClick={() => {
                        navigateToRelatedService(service);
                      }}
                                              className="
                                                w-full
                                                flex items-center justify-center gap-2
                                                bg-[#006ca5]
                                                text-white text-sm font-medium
                                                px-3 py-2
                                                rounded-md
                                                hover:bg-[#064a8c]
                                                transition
                                              "
                                            >
                                              View More
                                            </button>
                        
                        {service?.status === "Available" ? (
                          <div className="flex gap-2 items-end h-[17px]">
                            {service?.price ? (
                              <span className="flex font-semibold text-xl items-center justify-center leading-none">
                                <FaRupeeSign /> {service.price}
                              </span>
                            ) : (
                              <button type="button" onClick={(e) => {
                                e.stopPropagation();
                                getContactDetails(service.company_id);
                              }} className="flex items-center justify-center gap-1 hover:underline"><MdContactPhone className="w-5 h-5" /> Contact supplier </button>
                            )
                            }
                          </div>
                        ) : service?.status === "Out of Stock" || service?.status === "Discontinued" ? (
                          <p className="text-red-500 font-semibold text-xl">{service.status}</p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
                {lastEvaluatedKey && isFetchingMore && (
                  <div className="text-center mt-6">
                    <LoaderButton />
                    <p className="text-text_grey">Loading more related services...</p>
                  </div>
                )}
              </>
            ) : (
              <div className="flex justify-center items-center ">
                {!relatedServiceLoading && (
                  <p className="text-text_grey">No related services found</p>
                )}
              </div>
            )}
          </div>
    
          {/* Contact Details Modal */}
          {openDiv && user_id != contactDetails.target_user_id && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
              <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">
    
                <div className="absolute top-0 right-4 p-4 " onClick={() => {
                  setOpenDiv(false)
                }}>
                  <ImCross />
                </div>
                <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center"><TiInfo className="w-10 h-5 hidden md:flex" />{contactDetails?.successMessage || ''}</p>
                {contactDetails.target_user_phone_number && (
    
                  <div className="p-3  border rounded-lg mt-3 ">
                    <div className="">
                      <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => {
                        // navigateToCompanyDetails(contactDetails.company_id)
                      }}>
                        <span className="font-bold text-lg">{contactDetails.target_user_name?.slice(0, 25) || "N/A"} {contactDetails.company_name?.length > 25 && ".."}</span>
                        <span className="text-sm text-text_grey -mt-1">{contactDetails?.target_user_category}</span>
                      </div>
                    </div>
                    {contactDetails.target_user_phone_number && (
                      <div className="flex justify-start items-center py-1">
                        <p className="w-48 shrink-0">company contact number</p>
                        <span className="mr-1">:</span>
                        <a href={`tel:${contactDetails?.target_user_phone_number}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
                          {contactDetails?.target_user_phone_number}
                        </a>
    
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
          {isModalOpen && (
            <>
              <ImagePreviewModal
                images={imageOnlyUrls}
                isOpen={isModalOpen}
                onClose={closeModal}
                initialImage={modalImage}
                productName={service?.title}
              />
            </>
          )}
          <CustomToastContainer />
        </div>
        </div>
    </div>
     
  );
};

export default ServiceDetails;