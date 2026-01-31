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
import { FaEdit, FaRupeeSign } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import { product_category } from "@/app/constants/Data";
import Loader from "@/app/components/Loader";

// ServiceList Component
const ServiceList = () => {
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
  const user_id = user.company_id;
  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const product_category_data = Object.keys(product_category);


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
      const response = await apiClient.post("/getServicesByCompanyId", {
        command: "getServicesByCompanyId",
        company_id: user_id,
        limit: 40
      });
      if (response.data.status === 'success') {
        const services = response.data.response;

        const uniqueServices = [...new Set([...allServices, ...services])];
        setAllServices(uniqueServices);
        setFilteredServices(uniqueServices);

        setLastEvaluatedKey(response.data.lastEvaluatedKey || null);

        await Promise.all(
          services.map(async (service) => {
            if (service.images[0]) {
              try {
                const res = await apiClient.post(
                  process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                  {
                    command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                    key: service.images[0],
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
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");


  const navigateToServiceEnquiries = (service_id) => {
    router.push(`/company-dashboard/service/my-service-enquiries/${service_id}`);
  };

    const navigateToServiceDetails = (service) => {
  if (!service) return;

  const slug = slugify(service.title);

  router.push(
    `/company-dashboard/service/${slug}?sid=${service.service_id}`
  );
};



    const navigateToCompanyDetails = (service) => {
  if (!service?.company_id) return;

  sessionStorage.setItem(
    "admin_selected_company",
    JSON.stringify({
      company_id: service.company_id,
      company_name: service.company_name,
    })
  );

  const slug = service.company_name
    ?.toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

  if (user.user_type === "users") {
    router.push(`/user-dashboard/company/${slug}`);
  } else if (user.user_type === "company") {
    router.push(`/company-dashboard/company/${slug}`);
  } else {
    router.push(`/admin-dashboard/company/${slug}`);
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

  const handleEditPress = (service_id) => {
    router.push(`/company-dashboard/service/edit/?service_id=${encodeURIComponent(JSON.stringify(service_id))}`);

  };

  const handleDelete = async (service) => {
    const service_id = service.service_id;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/deleteService', {
          command: "deleteService",
          user_id: user.company_id,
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
          setFilteredServices(filteredServices.filter(post => post.service_id !== service_id));
          toast.success("Service has been successfully deleted.");
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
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

  return (
    <div className="w-full max-w-none flex flex-col md:flex-row min-h-screen relative" style={{
      width: '100% !important',
      maxWidth: 'none !important'
    }}>


      {/* Right Section (Service Listings) */}
      <div className="w-full max-w-none p-2">
        {filteredServices?.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {filteredServices?.map((service) => (
                <div
                  key={service.service_id}
                  className="bg-bme_white bme-input rounded-lg dark:border shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015] cursor-pointer"
                  onClick={() => navigateToServiceDetails(service)}
                >
                  <img
                    src={serviceImageUrls[service.service_id] || setDefaultImage(service?.images[0])}
                    alt={service.title}
                    onContextMenu={(e) => e.preventDefault()}
                    onError={(e) => e.target.src = '/assets/images/service-defaultImage.webp'}
                    className="w-full h-48 object-contain p-2"
                  />
                  <div className="p-4">
                    <div className="flex flex-col justify-start mb-2 -mt-4 cursor-pointer" onClick={(e) => {
  e.stopPropagation();
  navigateToCompanyDetails(service);
}}
>
                      <span className=" text-xl">{service.company_name?.slice(0, 25) || "N/A"} {service.company_name?.length > 25 && ".."}</span>
                      <span className="text-sm text-text_grey -mt-1">{service?.company_category}</span>
                    </div>
                    <h4 className="text-xl ">{service.title?.slice(0, 25) || "N/A"} {service.title?.length > 25 && ".."} </h4>
                    <p className="text-text_grey mb-4">({service.category?.slice(0, 25) || "N/A"} {service.category?.length > 25 && ".."})</p>
                    <p className="text-text_grey mb-4">{service.description.slice(0, 35)}...</p>

                    {service?.status === "Available" ? (
                      <div className="flex gap-2 items-end h-[17px]">
                        {service?.price && (
                          <span className="flex font-semibold text-2xl items-center justify-center leading-none">
                            <FaRupeeSign /> {service.price}
                          </span>
                        )}
                      </div>
                    ) : service?.status === "Out of Stock" || service?.status === "Discontinued" ? (
                      <p className="text-red-500 font-semibold text-xl">{service.status}</p>
                    ) : null}

                    <div className="flex justify-start space-x-3 mt-3">
                      <button
                        className="custom-btn text-sm p-1"
                        onClick={(e) => {
                          e.stopPropagation()
                          navigateToServiceEnquiries(service.service_id)
                        }
                        }
                      >
                        View all enquiries
                      </button>
                      {service.company_id === user_id ? (
                        <>
                          <button
                            className="custom-btn text-sm"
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
                        </>
                      ) : (
                        <button
                          type="button"
                          className={`custom-btn`}
                          onClick={(e) => {
                            e.stopPropagation();
                            getContactDetails(service.company_id);
                          }}
                        >
                          Contact
                        </button>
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
            <p className="text-center mb-2">No services found.</p>
            <button
              onClick={() => {
                router.push('/company-dashboard/service/post')
              }}
              className="custom-btn"
            >
              Add services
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
    </div>
  );
};

export default ServiceList;