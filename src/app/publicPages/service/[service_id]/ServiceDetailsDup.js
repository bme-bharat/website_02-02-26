'use client';
import React, { useEffect, useLayoutEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import { FaFilePdf, FaRupeeSign, FaShareSquare } from "react-icons/fa";
import { ImCross } from "react-icons/im";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import LoaderButton from "@/app/components/LoaderButton";
import axios from "axios";
import Disclaimer from "@/app/components/Desclimer/Desclimer";
import Image from "next/image";
import { useSearchParams } from "next/navigation";



const ServiceDetailsDup = () => {
  const router = useRouter();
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
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const isLoggedIn = false; // replace with auth state
  const [service, setService] = useState([]);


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
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const getPreviewText = (text) => {
    const words = text?.split(" ");
    return words?.slice(0, 50)?.join(" ");
  };
  const urlPattern = /https?:\/\/[^\s]+/;

    const isImageFile = (url = "") =>
  /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(url);

const isVideoFile = (url = "") =>
  /\.(mp4|webm|mov)$/i.test(url);

const isPdfFile = (url = "") =>
  /\.pdf$/i.test(url);

const mediaForSlides = imageUrls.filter(
  (url) => isImageFile(url) || isVideoFile(url)
);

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

    const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/service-defaultImage.webp";
  };

  const fetchRelatedServices = async (service) => {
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
       setFilteredRelatedServices((prev) => {
  const combined = [...prev, ...sortedservices];

  const uniqueMap = new Map();
  combined.forEach(item => {
    uniqueMap.set(item.service_id, item);
  });

  return Array.from(uniqueMap.values());
});
      setLastEvaluatedKey(res.data?.lastEvaluatedKey ? res.data?.lastEvaluatedKey : null);

      const urlsObject = {};

      await Promise.all(
        serviceData.map(async (service) => {
          if (service?.images[0]) {
            try {
              const res = await apiClient.post(
                process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                {
                  command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                  key: service?.images[0],
                }
              );
              const img_url = await res.data;
              if (img_url) {
                urlsObject[service.service_id] = img_url;
              }
              setRelatedServicesImageUrls((prev) => ({ ...prev, ...urlsObject }));
            } catch (error) {
              console.error("Error fetching image URL:", error);
            }
          }
        })
      );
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
    fetchRelatedServices(service);
    setSelectedMedia(urls[0] || null);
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

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey]);

  const SharePost = ({ item }) => {
    const postUrl = `${window.location.origin}/publicPages/service/${service?.service_id}/${service?.title}`;

    return (
     <div className="flex space-x-2 items-center justify-center">
       <FaShareSquare
         onClick={() => router.push("/login")}
         className="text-text_grey cursor-pointer w-5 h-5"
       />
     
       {isLoggedIn ? (
         <>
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
         </>
       ) : (
         <>
           <LinkedinIcon size={22} round onClick={() => router.push("/login")} className="cursor-pointer"/>
           <FacebookIcon size={22} round onClick={() => router.push("/login")} className="cursor-pointer"/>
           <WhatsappIcon size={20} round onClick={() => router.push("/login")} className="cursor-pointer"/>
           <TwitterIcon size={22} round onClick={() => router.push("/login")} className="cursor-pointer"/>
         </>
       )}
     </div>
    );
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

  const openModal = (imageUrl, fileKey) => {

    setModalImage(imageUrl); // or any image URL you want to preview
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
  };

  return (
    <div className="min-h-screen flex flex-col">
           <div className="flex-1 max-w-full flex bg-[#f5f5f5] flex-col gap-2 p-2 md:p-4 overscroll-none">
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
              <div className="mx-auto w-full md:flex md:gap-2">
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
                                  onClick={() => router.push("/login")}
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
                          onClick={() => router.push("/login")} 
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
                    <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => router.push("/login")}>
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
                    <div className="flex gap-2 items-end">
                      {service?.price && (
                        <span className="flex font-semibold text-xl items-center justify-center leading-none">
                          <FaRupeeSign /> {service.price}
                        </span>
                      )}
                    </div>
                  ) : service?.status === "Out of Stock" || service?.status === "Discontinued" ? (
                    <p className="text-red-500 font-semibold text-2xl">{service.status}</p>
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
                    
                    <div className="flex justify-start items-center gap-2 flex-wrap">
                                      {service.company_id && (
                      <button
                        type="button"
                        onClick={() => router.push("/login")}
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
                   
                        <button
                          type="button"
                          className=" flex items-center justify-center gap-2
                      bg-white border border-[#006ca5]
                      text-[#006ca5] w-[190px] text-[18px] font-medium
                      px-6 py-2
                      rounded-md
                      hover:text-white hover:bg-[#064a8c]
                      transition"
                         onClick={() => router.push("/login")}
                        >
                          Send Enquiry
                        </button>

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
                         onClick={() => router.push("/login")}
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
                            
                             <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => router.push("/login")}>
                              <span className="
                                text-h1  
                                line-clamp-2 
                                leading-snug
                                min-h-[2.6em] text-[11px]
                              ">{service?.company_name}</span>
                            </div>
        
                            <button
                            onClick={() => router.push("/login")}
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

export default ServiceDetailsDup;