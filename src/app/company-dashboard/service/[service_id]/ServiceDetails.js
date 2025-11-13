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
import ImageZoomModal from "@/app/utils/ImageZoomModal";
import { FaCheck, FaDownload, FaPlay } from "react-icons/fa6";

const ServiceDetails = () => {
  const router = useRouter();
  const params = useParams();
  const service_id = params.service_id;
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
  const [service, setService] = useState([]);

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const user_id = user?.user_id ? user?.user_id : user?.company_id;
  const user_type = user?.user_type;
  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Enquiry modal states
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryDescription, setEnquiryDescription] = useState('');
  const [enquiryFile, setEnquiryFile] = useState(null);
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const getPreviewText = (text) => {
    const words = text?.split(" ");
    return words?.slice(0, 50)?.join(" ");
  };
  const urlPattern = /https?:\/\/[^\s]+/;

const fetchRelatedServices = async (service) => {
  if (lastEvaluatedKey) {
    setIsFetchingMore(true);
  } else {
    setRelatedServiceLoading(true);
    // Clear existing services when starting a new fetch (not loading more)
    setFilteredRelatedServices([]);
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
    
    // Only append when loading more, otherwise replace
    if (lastEvaluatedKey) {
      setFilteredRelatedServices((prev) => ([...prev, ...sortedservices]));
    } else {
      setFilteredRelatedServices(sortedservices);
    }
    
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

  const fetchEnquiredServices = async () => {
    try {
      const res = await apiClient.post("/getEnquiredServices", {
        command: "getEnquiredServices",
        user_id: user_id,
      });

      const serviceData = res.data.response || [];
      setAppliedServices(serviceData.map((service) => service.service_id));
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  }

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
      fetchEnquiredServices();
      fetchImageUrls(service)
    } catch (error) {
      console.error("Error fetching service data:", error);

    }
  };

  useEffect(() => {
    if (service_id) {
      fetchservice(service_id)
      fetchImageUrls();
    }

  }, []);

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
    const postUrl = `${window.location.origin}/service/${service?.company_id}/${service?.service_id}`;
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
        <WhatsappShareButton url={postUrl} title={item?.title}>
          <WhatsappIcon size={20} round />
        </WhatsappShareButton>

      <FacebookShareButton url={postUrl} quote={item?.title}>
          <FacebookIcon size={22} round />
        </FacebookShareButton>
        <TwitterShareButton url={postUrl} title={item?.title}>
          <TwitterIcon size={22} round />
        </TwitterShareButton>
       
      </div>
    );
  };

  const navigateToCompanyDetails = (company_id) => {

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/company/${company_id}`);
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/company/${company_id}`);
      } else {
        return router.push(`/admin-dashboard/company/${company_id}`);
      }
    }
    return window.location.href = 'https://bmebharat.com/login';;
  };

  const navigateToServiceDetails = (service_id) => {
    if (user_type) {
    
      if (user_type === 'users') {
        return router.push(`/user-dashboard/service/${service_id}`);
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/service/${service_id}`);
      } else {
        return router.push(`/admin-dashboard/service/${service_id}`);
      }
    }
    return window.location.href = 'https://bmebharat.com/login';;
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

  const enquireService = async (service) => {
    if (!user) {
      toast.error("Please log in to apply for the service.");
      return;
    }
    setIsEnquiryModalOpen(true);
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
    setModalImage(imageUrl); // or any image URL you want to preview
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
  };

  return (
<div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-white dark:bg-gray-900 transition-colors duration-300">
  {/* Main Product Section */}
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Left: Image & Media Gallery */}
    <div className="space-y-4">
  {/* Main Media Display */}
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors duration-300">
    <div className="aspect-square flex items-center justify-center p-4">
      {selectedMedia?.endsWith(".pdf") ? (
        <div className="text-center p-8">
          <FaFilePdf className="w-20 h-20 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400 mb-4">Service Brochure</p>
          <a
            href={selectedMedia}
            download="service-brochure.pdf"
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
          onContextMenu={(e) => e.preventDefault()}
          onError={(e) => {
            console.error("Video failed to load:", e.target.error);
            e.target.style.display = 'none';
          }}
        />
      ) : (
        <img 
          src={selectedMedia} 
          alt="Selected service" 
          onClick={() => openModal(selectedMedia)}
          className="w-full h-full object-contain cursor-zoom-in"
          onContextMenu={(e) => e.preventDefault()}
          onError={(e) => e.target.src = '/assets/images/service-defaultImage.webp'}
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
            onContextMenu={(e) => e.preventDefault()}
            onError={(e) => e.target.src = '/assets/images/service-defaultImage.webp'}
          />
        )}
      </button>
    ))}
  </div>

  {/* Mobile Swiper (Hidden on desktop) */}
  <div className="block sm:hidden">
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors duration-300">
      <div className="h-[300px]">
        <Swiper
          modules={[Pagination]}
          pagination={{ clickable: true }}
          spaceBetween={10}
          slidesPerView={1}
          className="w-full h-full"
        >
          {imageUrls.map((media, index) => (
            <SwiperSlide key={index} className="outline-none focus:outline-none">
              {media.endsWith(".pdf") ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8">
                  <FaFilePdf className="w-16 h-16 text-red-500 mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 mb-4">Service Brochure</p>
                  <a
                    href={media}
                    download="service-brochure.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm"
                  >
                    <FaDownload />
                    Download PDF
                  </a>
                </div>
              ) : media.endsWith(".mp4") ? (
                <video 
                  src={media} 
                  autoPlay 
                  muted 
                  controls 
                  controlsList="nodownload"
                  className="w-full h-full object-contain"
                  onContextMenu={(e) => e.preventDefault()}
                  onError={(e) => {
                    console.error("Video failed to load:", e.target.error);
                    e.target.style.display = 'none';
                  }}
                />
              ) : (
                <img 
                  src={media} 
                  alt={`Service media ${index + 1}`}
                  onClick={() => openModal(media)}
                  className="w-full h-full object-contain cursor-zoom-in"
                  onContextMenu={(e) => e.preventDefault()}
                  onError={(e) => e.target.src = '/assets/images/service-defaultImage.webp'}
                />
              )}
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  </div>
</div>

        {/* Right: Service Details */}
   <div className="space-y-6">
         <div className="flex items-start justify-between">
            <div className="cursor-pointer group" onClick={() => {
              navigateToCompanyDetails(service.company_id);
            }}>
                <div className="flex items-center gap-3 mb-2">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {service?.company_name || "N/A"}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{service?.company_category}</p>
        </div>
      </div>
            </div>
            <SharePost item={service} />
          </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
    <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
      {service?.title}
    </h1>
    <div className="inline-flex items-center gap-2 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full self-start transition-colors duration-300">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {service?.category}
      </span>
    </div>
  </div>
         <div className="prose prose-gray max-w-none">
    <div className={`text-gray-600 dark:text-gray-400 leading-relaxed ${
      !isExpanded ? 'line-clamp-3' : ''
    }`}>
      {service?.description?.split(" ").map((word, index) => {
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
    {service?.description && (
      <button
        onClick={toggleExpand}
        className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm mt-2"
      >
        {isExpanded ? "Show less" : "Read more"}
      </button>
    )}
  </div>
          {service?.status === "Available" ? (
            <div className="flex gap-2 items-end">
              {service?.price && (
                <span className="flex font-semibold text-xl items-center justify-center leading-none text-gray-900 dark:text-white">
                  <FaRupeeSign /> {service.price}
                </span>
              )}
            </div>
          ) : service?.status === "Out of Stock" || service?.status === "Discontinued" ? (
            <p className="text-red-500 dark:text-red-400 font-semibold text-2xl">{service.status}</p>
          ) : null}

          {/* Specifications */}

{service?.specifications && 
  Object.entries(service.specifications).some(([_, value]) => value) && (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-300">
    <div className="flex items-center gap-3 mb-6">
      <div className="w-1.5 h-6 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full shadow-sm"></div>
      <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
        Specifications
      </h3>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {Object.entries(service.specifications)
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
          <div
            key={key}
            className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200 hover:shadow-sm border border-gray-100 dark:border-gray-600"
          >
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
  </div>
)}


          <div className="flex justify-start items-center gap-2">
            {imageUrls.map((media) => (
              media.endsWith('.pdf') ? (
                <a
                  href={media}
                  download="brochure.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit flex flex-col gap-2 p-5 items-center justify-center text-text_grey dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <span className="text-sm font-bold"><FaFilePdf className="w-10 h-10" /></span>
                  <span className="text-sm font-bold">Brochure</span>
                </a>
              ) : (
                null
              )
            ))}

            {(user_id != service.company_id) && (
              appliedServices?.includes(service.service_id) ? (
                <button
                  type="button"
                  className="custom-btn bg-red-500 hover:bg-red-600 text-white"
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
                  className="custom-btn bg-blue-500 hover:bg-blue-600 text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    enquireService(service);
                  }}
                >
                  Enquire service
                </button>
              )
            )}

            {service.company_id != user_id && (
              <button
                type="button"
                className={`custom-btn bg-white dark:bg-gray-800 text-[#075acb] dark:text-blue-400 border border-[#075acb] dark:border-blue-400 hover:bg-[#075acb] dark:hover:bg-blue-600 hover:text-white dark:hover:text-white transition-all duration-300`}
                onClick={(e) => {
                  getContactDetails(service.company_id)
                }}
              >
                Contact supplier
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

      {/* Related services */}
 <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 transition-colors duration-300">
  <div className="flex items-center justify-between mb-6">
    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Related Services</h2>
    {filteredRelatedServices?.length > 4 && (
      <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
        View all
      </button>
    )}
  </div>

  {relatedServiceLoading ? (
    <div className="flex justify-center py-12">
      <Loader />
    </div>
  ) : filteredRelatedServices?.length > 0 ? (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {filteredRelatedServices.map((service) => (
        <div
          key={service.service_id}
          onClick={() => navigateToServiceDetails(service.service_id)}
          className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full"
        >
          {/* Image Section - Fixed Height */}
          <div className="aspect-square bg-gray-50 dark:bg-gray-700 p-4 flex items-center justify-center transition-colors duration-300">
            <img
              src={relatedServicesImageUrls[service.service_id] || setDefaultImage(service?.images[0])}
              alt={service.title}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 max-h-48"
              onError={(e) => e.target.src = '/assets/images/service-defaultImage.webp'}
              onContextMenu={(e) => e.preventDefault()}
            />
          </div>
          
          {/* Content Section - Fixed Height with consistent spacing */}
          <div className="p-4 flex flex-col flex-1">
            {/* Company Info - Company name above category */}
            <div 
              onClick={(e) => {
                e.stopPropagation();
                navigateToCompanyDetails(service.company_id);
              }}
              className="cursor-pointer mb-3"
            >
              <p className="font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate text-sm mb-1">
                {service.company_name || "N/A"}
              </p>
              <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full inline-block truncate max-w-full transition-colors duration-300">
                {service.company_category || "N/A"}
              </span>
            </div>
            
            {/* Service Title - Single Line Truncated */}
            <h3 className="font-bold text-gray-900 dark:text-white mb-2 truncate text-base">
              {service.title || "N/A"}
            </h3>
            
            {/* Category - Single Line */}
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 truncate">
              {service.category || "N/A"}
            </p>
            
            {/* Description - Limited to 2 lines */}
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2 flex-1">
              {service.description}...
            </p>
            
    <div className="flex items-center justify-between mt-auto">
  {/* Price or Contact Supplier */}
  {service?.price ? (
    <span className="text-lg font-bold text-gray-900 dark:text-white">
      ₹{service.price}
    </span>
  ) : (
    <button 
      onClick={(e) => {
        e.stopPropagation();
        getContactDetails(service.company_id);
      }}
      className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm truncate flex items-center gap-1 transition-colors"
    >
      <MdContactPhone className="w-4 h-4 flex-shrink-0" />
      Contact supplier
    </button>
  )}
  
  {/* Action Buttons */}
  <div className="flex gap-2">
    <button
      onClick={(e) => {
        e.stopPropagation();
        navigateToServiceDetails(service.service_id);
      }}
      className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm whitespace-nowrap"
    >
      View more
    </button>
    
    {/* Show Contact button only if: 
        - User is not the service owner AND 
        - Price is available (so we don't have two contact buttons) */}
    {service.company_id != user_id && service?.price && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          getContactDetails(service.company_id);
        }}
        className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm whitespace-nowrap"
      >
        Contact
      </button>
    )}
  </div>
</div>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="text-center py-12">
      <p className="text-gray-500 dark:text-gray-400 text-lg">No related services found</p>
    </div>
  )}

  {lastEvaluatedKey && isFetchingMore && (
    <div className="text-center mt-8">
      <LoaderButton />
      <p className="text-gray-500 dark:text-gray-400 mt-2">Loading more services...</p>
    </div>
  )}
</div>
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
      {/* Enquiry Modal */}
      {isEnquiryModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-bme_white dark:bg-gray-800 p-4 rounded-lg shadow-lg w-full max-w-md transition-colors duration-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="custom-h1 text-gray-900 dark:text-white">Service Enquiry</h3>
              <button
                onClick={() => {
                  setIsEnquiryModalOpen(false);
                  setEnquiryDescription('');
                  setEnquiryFile(null);
                }}
                className="text-text_grey dark:text-gray-400 hover:text-text_grey dark:hover:text-gray-300"
              >
                <ImCross />
              </button>
            </div>

            <div className="mb-4">
              <label htmlFor="enquiryDescription" className="block text-text_grey dark:text-gray-400 mb-1">
                Description *
              </label>
              <textarea
                id="enquiryDescription"
                value={enquiryDescription}
                onChange={(e) => setEnquiryDescription(e.target.value)}
                className="w-full px-3 py-2 bme-input border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                rows={4}
                placeholder="Describe your enquiry in detail..."
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="enquiryFile" className="block text-text_grey dark:text-gray-400 mb-1">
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
                className="w-full px-3 py-2 bme-input border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              {enquiryFile && (
                <p className="mt-1 text-sm text-text_grey dark:text-gray-400">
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
                className="px-4 py-2 custom-btn bg-gray-500 hover:bg-gray-600 text-white"
                disabled={isSubmittingEnquiry}
              >
                Cancel
              </button>
              <button
                onClick={submitEnquiry}
                className="px-4 py-2 custom-btn bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center"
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

      {isModalOpen && (
        <ImageZoomModal
          imageUrl={modalImage}
          isOpen={isModalOpen}
          onClose={closeModal}
          defaultImage={'/assets/images/product-defaultImage.webp'}
        />
      )}

      <CustomToastContainer />
           <div className="w-full flex justify-center mt-4">
  <button
    onClick={() => router.back()}
    className="custom-btn bg-gray-500 hover:bg-gray-600 text-white"
  >
    Back
  </button>
</div>
    </div>
  );
};

export default ServiceDetails;