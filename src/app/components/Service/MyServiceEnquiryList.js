'use client';
import React, { useEffect, useState, useContext } from "react";
import { toast } from "react-toastify";
import { CiSearch } from "react-icons/ci";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { TiInfo } from "react-icons/ti";
import { ImCross } from "react-icons/im";
import { FaRupeeSign } from "react-icons/fa";
import { product_category } from "@/app/constants/Data";
import Loader from "@/app/components/Loader";
import { IoAttachSharp } from "react-icons/io5";
import EnquiryDetailsModal from "@/app/components/service_component/EnquiryDetailsModal";

// ServiceList Component
const MyServiceEnquiryList = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [serviceImageUrls, setServiceImageUrls] = useState({});
    const [filteredServices, setFilteredServices] = useState([]);
    const [allServices, setAllServices] = useState([]);

    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [loading, setLoading] = useState(false)

    const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
    const router = useRouter();
    const { user } = useContext(AuthContext);

    useEffect(() => {
        if (!user || (Array.isArray(user) && user?.length === 0)) {
            router.push('/');
        }
    }, [user, router]);

    if (!user || (Array.isArray(user) && user?.length === 0)) {
        return null;
    }
    const user_id = user.company_id || user.user_id;
    const user_type = user.user_type

    const [contactDetails, setContactDetails] = useState([]);
    const [openDiv, setOpenDiv] = useState(false);
    const [selectedCategories, setSelectedCategories] = useState([]);

    const product_category_data = Object.keys(product_category);

    const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
    const [selectedServiceData, setSelectedServiceData] = useState([]);


    useEffect(() => {
        const filterServices = async () => {
            if (!searchQuery.trim() && selectedCategories?.length === 0) {
                setFilteredServices(allServices);
                return;
            }

            try {
                const response = await apiClient.post('/searchServices', {
                    command: 'searchServices',
                    searchQuery: searchQuery.trim(),
                    categories: selectedCategories,
                    limit: 100,
                });

                if (response.data.status === 'success') {
                    const uniqueFilteredServices = [...new Set(response.data.response)];
                    setFilteredServices(uniqueFilteredServices);
                } else {
                    setFilteredServices([]);
                }
            } catch (error) {
                console.error('Error searching services:', error);
                toast.error('Error fetching services');
            }
        };

        filterServices();
    }, [searchQuery, selectedCategories]);

    const fetchServices = async () => {
        if (lastEvaluatedKey) {
            setIsFetchingMore(true);
        } else {
            setLoading(true);
        }

        let urlsObject = {};
        try {
            const response = await apiClient.post("/getEnquiredServices", {
                command: "getEnquiredServices",
                user_id: user_id,
                limit: 40
            });

            if (response.data.status === 'success') {
                const services = response.data.response;

                const uniqueServices = [...new Set([...allServices, ...services])];
                setAllServices(uniqueServices);
                setFilteredServices(uniqueServices);

                setLastEvaluatedKey(response.data.lastEvaluatedKey || null);

                await Promise.all(
                    services && services?.map(async (service) => {
                        if (service.service_images && service?.service_images[0]) {
                            try {
                                const res = await apiClient.post(
                                    process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                                    {
                                        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                        key: service.service_images[0],
                                    }
                                );
                                const img_url = await res.data;
                                if (img_url) {
                                    urlsObject[service.service_id] = img_url;
                                }
                            } catch (error) {
                                console.error("Error fetching image URL:", error);
                            }
                        }
                    })
                );
                await Promise.all(
                    services && services?.map(async (service) => {
                        if (service.enquiry_fileKey) {
                            try {
                                const res = await apiClient.post(
                                    process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                                    {
                                        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                        key: service.enquiry_fileKey,
                                    }
                                );
                                const img_url = await res.data;
                                if (img_url) {
                                    urlsObject[service.enquiry_id] = img_url;
                                }
                            } catch (error) {
                                console.error("Error fetching image URL:", error);
                            }
                        }
                    })
                );
                setServiceImageUrls(urlsObject);
            }
        } catch (error) {
            console.error(error);
            toast.error('Error fetching more services');
        } finally {
            setIsFetchingMore(false);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices()
    }, [])

    useEffect(() => {
        const handleScroll = () => {
            if (
                !isFetchingMore &&
                lastEvaluatedKey &&
                !searchQuery.trim() &&
                window.innerHeight + document.documentElement.scrollTop + 500 >=
                document.documentElement.offsetHeight
            ) {
                fetchServices();
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isFetchingMore, lastEvaluatedKey]);

    const slugify = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

const navigateToServiceDetails = (service) => {
  const slug = slugify(service.service_title || service.title || "service");

  let url = "";

  if (user_type === "users") {
    url = `/user-dashboard/service/${slug}?sid=${service.service_id}`;
  } else if (user_type === "company") {
    url = `/company-dashboard/service/${slug}?sid=${service.service_id}`;
  } else {
    url = `/admin-dashboard/service/${slug}?sid=${service.service_id}`;
  }

  router.push(url);
};


    const navigateToCompanyDetails = (company_id) => {
      

        if (user_type === 'company') {
            router.push(`/company-dashboard/company/${company_id}`);
        } else if (user_type === 'users') {
            router.push(`/user-dashboard/company/${company_id}`);
        } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
            router.push(`/admin-dashboard/company/${company_id}`);
        } else {
            console.error("User type not recognized for company details.");
        }
    };

    const navigateToAllServices = () => {
     

        if (user_type === 'company') {
            router.push('/company-dashboard/service');
        } else if (user_type === 'users') {
            router.push('/user-dashboard/service');
        } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
            router.push('/admin-dashboard/service');
        } else {
            console.error("User type not recognized for all services.");
        }
    };


    const getContactDetails = async (company_id) => {

        try {
            const res = await apiClient.post("/getContactDetails", {
                command: "getContactDetails",
                target_user_id: company_id,
                user_id: user_id
            });

            if (res.data.status === "success") {
                const contactDetails = res.data.response || [];
                setContactDetails(contactDetails);
                setOpenDiv(true);
            } else {
                setContactDetails([]);
                setOpenDiv(false);
            }
        } catch (error) {
            console.error("Error fetching services:", error);
        }
    };

    const handleRevoke = async (service) => {
        const service_id = service.service_id;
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
                if (service?.enquiry_fileKey) {
                    const fileKey = service.enquiry_fileKey;
                    await apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey });
                }
                setFilteredServices(filteredServices.filter(post => post.service_id !== service_id));
                toast.success('Enquiry Revoked. The enquiry has been successfully revoked!');
            } else {
                toast.error(`Failed to revoke service: ${response.data.status_message}`);
            }
        } catch (error) {
            toast.error(`Error revoking service: ${error.message}`);
        }
    };

    if (loading) {
        return <Loader />
    }

    const setDefaultImage = (fileKey) => {
        if (fileKey) {
            return "/assets/images/bg-white.jpeg";
        }

        return "/assets/images/company-defaultImage.jpg";
    };

    const handleCardClick = (service) => {
        setSelectedServiceData(service);
        setIsEnquiryModalOpen(true);

    };

    return (
        <div className="flex flex-col md:flex-row min-h-screen bg-bme_white max-w-bme mx-auto relative">
            {/* Right Section (Service Listings) */}
            <div className="p-4 mx-auto">
                {filteredServices?.length > 0 ? (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                            {filteredServices?.map((service) => (
                                <div
                                    key={service.service_id}
                                    className="bg-bme_white bme-input rounded-lg shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015] cursor-pointer"
                                    onClick={() => navigateToServiceDetails(service)}
                                >
                                    <img
                                        src={serviceImageUrls[service.service_id] || setDefaultImage(service?.images[0])}
                                        alt={service.service_title}
                                        onContextMenu={(e) => e.preventDefault()}
                                        onError={(e) => e.target.src = '/assets/images/service-defaultImage.webp'}
                                        className="w-full h-48 object-contain mb-4 p-2"
                                    />
                                    <div className="p-4">

                                        <h4 className="text-h1 font-semibold">{service.service_title?.slice(0, 20) || "N/A"} {service.service_title?.length > 25 && ".."} </h4>
                                        <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => navigateToCompanyDetails(service.company_id)}>
                                            <span className="font-bold">{service.company_name?.slice(0, 20) || "N/A"} {service.company_name?.length > 25 && ".."}</span>
                                            <span className="text-sm text-text_grey -mt-1">{service?.company_category}</span>
                                        </div>
                                        <div className="rounded-lg p-2 mb-2" onClick={(e) => {
                                            e.stopPropagation();
                                            handleCardClick(service);
                                        }}>
                                            <p className="font-semibold text-text_grey mb-2 underline">Enquiry details</p>

                                            <p className="text-text_grey line-clamp-2">
                                                {service.enquiry_description}
                                            </p>

                                            {service.enquiry_fileKey && (
                                                <a
                                                    href={serviceImageUrls[service.enquiry_id]}
                                                    target="_blank"
                                                    onClick={(e) => e.stopPropagation()}
                                                    rel="noopener noreferrer"
                                                    className="text-blue-600 hover:underline text-sm flex mt-1"
                                                >
                                                    <IoAttachSharp className="w-5 h-5 " /> Enquiry attachment
                                                </a>
                                            )}
                                        </div>


                                        {service?.status === "Available" ? (
                                            <div className="flex gap-2 items-end h-[17px]">
                                                {service?.price ? (
                                                    <span className="flex font-semibold text-h1 items-center justify-center leading-none">
                                                        <FaRupeeSign /> {service.price}
                                                    </span>
                                                ) : (
                                                    <button type="button" onClick={(e) => {
                                                        e.stopPropagation()
                                                        getContactDetails(service.company_id)
                                                    }} className="flex items-center justify-center gap-1 hover:underline"><MdContactPhone className="w-5 h-5" /> Contact supplier </button>
                                                )
                                                }
                                            </div>
                                        ) : service?.status === "Out of Stock" || service?.status === "Discontinued" ? (
                                            <p className="text-red-500 font-semibold text-lg">{service.status}</p>
                                        ) : null}

                                        <div className="flex justify-start space-x-3 mt-3">
                                            <button
                                                className="custom-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    handleCardClick(service)
                                                }
                                                }
                                            >
                                                View more
                                            </button>
                                            {service.user_id === user_id && (
                                                <>

                                                    <button
                                                        className="custom-btn"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleRevoke(service);
                                                        }}
                                                    >
                                                        Revoke enquiry
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {lastEvaluatedKey && isFetchingMore && (
                            <div className="text-center mt-6">
                                <p className="text-text_grey">Loading more services...</p>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="flex min-h-screen flex-col items-center justify-center bg-bme_white">
                        <p className="text-center mb-2">No enquiries found.</p>
                        <button
                            onClick={() => {
                                navigateToAllServices()
                            }}
                            className="custom-btn"
                        >
                            All services
                        </button>
                    </div>
                )}
            </div>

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
                                {/* {contactDetails.company_email_id && (
                   <div className="flex justify-start items-center pt-1">
                     <p className="w-48">company email id</p>
 
 
                     <a href={`mailto:${contactDetails?.company_email_id}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
                       : {" "} {contactDetails?.company_email_id || "Not specified"}
                     </a>
 
                   </div>
                 )} */}
                            </div>
                        )}
                    </div>
                </div>
            )}
            <CustomToastContainer />
            {isEnquiryModalOpen && (
                <EnquiryDetailsModal
                    service={selectedServiceData} // Assuming you want to show details of the first enquiry
                    fileUrls={serviceImageUrls}
                    setIsEnquiryDetailsModalOpen={setIsEnquiryModalOpen}
                />
            )}
        </div>
    );
};

export default MyServiceEnquiryList;