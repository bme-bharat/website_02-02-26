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
import { MdContactPhone, MdDelete } from "react-icons/md";
import { product_category } from "@/app/constants/Data";
import { ChevronDown, ChevronUp } from "lucide-react";
import Loader from "@/app/components/Loader";
import SearchComponent from "@/app/utils/searchComponent";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";

const CategoryFilter = ({ product_category_data, selectedCategories, setSelectedCategories }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleCheckboxChange = (category) => {
  
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleClear = () => {
    setSelectedCategories([]);
  };

  return (
    <div className="my-0 mb-4 md:my-4">
      {/* Small screen toggle button */}
      <div className="md:hidden flex justify-between items-center cursor-pointer gap-5 w-[90vw]" onClick={() => setIsOpen(!isOpen)}>
        <h4 className="flex items-center justify-center gap-2">Filter by category{isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}</h4>

        <button type="button" onClick={(e) => {
          e.stopPropagation()
          handleClear()
          setIsOpen(false)
        }} className="px-3 py-1 custom-btn">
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

      {/* Category list, hidden on small screens if closed */}
      <div className={`${isOpen ? "block" : "hidden"} md:block space-y-2 mt-2`}>
        {product_category_data?.map((category) => (
          <div key={category} className="flex items-start">
            <input
              type="checkbox"
              id={category}
                autoComplete="off"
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

// ServiceList Component
const ServiceList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [serviceImageUrls, setServiceImageUrls] = useState({});
  const [filteredServices, setFilteredServices] = useState([]);
  const [allServices, setAllServices] = useState([]);

  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [loading, setLoading] = useState(false)

  const { setIsFetchingMoreContext } = useContext(FetchMoreContext)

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
  const user_id = user.user_id;
  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const product_category_data = Object.keys(product_category);


  useEffect(() => {
    const filterServices = async () => {
      if (selectedCategories.length === 0) {
        setFilteredServices(allServices);
        return;
      }

      try {
        const response = await apiClient.post('/searchServices', {
          command: 'searchServices',
          categories: selectedCategories,
          limit: 100,
        });

        if (response.data.status === 'success') {
          const uniqueFilteredServices = [...new Set(response.data.response)];
          const services = response.data.response;
          const urlsObject = {};
          setFilteredServices(uniqueFilteredServices);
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
          setServiceImageUrls((prev) => ({ ...prev, ...urlsObject }));
        } else {
          setFilteredServices([]);
        }
      } catch (error) {
        console.error('Error searching services:', error);
        toast.error('Error fetching services');
      }
    };

    filterServices();
  }, [selectedCategories]);

  const fetchMoreServices = async () => {
    if (lastEvaluatedKey) {
      setIsFetchingMore(true);
    } else {
      setLoading(true);
    }
    try {
      const response = await apiClient.post('/getAllServices', {
        command: 'getAllServices',
        limit: 12,
        lastEvaluatedKey,
      });

      if (response.data.status === 'success') {
        const services = response.data.response;

        const uniqueServices = [...new Set([...allServices, ...services])];
        setAllServices(uniqueServices);
        setFilteredServices(uniqueServices);
        await getImageUrls(uniqueServices)
        setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
        if (response.data.lastEvaluatedKey !== null) {
          setIsFetchingMoreContext(true)
        } else {
          setIsFetchingMoreContext(false)
        }
      }
    } catch (error) {
      console.error(error);
      toast.error('Error fetching more services');
    } finally {
      setIsFetchingMore(false);
      setLoading(false);
    }
  };

  // useEffect(() => {
  //   fetchMoreServices()
  // }, [])


  useEffect(() => {
    const handleScroll = () => {
      if (
        !isFetchingMore &&
        lastEvaluatedKey &&
        window.innerHeight + document.documentElement.scrollTop + 500 >=
        document.documentElement.offsetHeight
      ) {
        fetchMoreServices();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey]);

  const navigateToServiceDetails = (service_id) => {
  
    router.push(`/admin-dashboard/service/${service_id}`);
  };

  const navigateToServiceEnquiries = (service_id) => {
    router.push(`/admin-dashboard/service/my-service-enquiries/${service_id}`);
  };

  const navigateToCompanyDetails = (company_id) => {
 
    router.push(`/admin-dashboard/company/${company_id}`);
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
    router.push(`/admin-dashboard/service/edit/?service_id=${encodeURIComponent(JSON.stringify(service_id))}`);
 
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

  // get if scrolled
  const [scrolled, setScrolled] = useState(false);
  const toggleVisibility = () => {
    if (window.scrollY > 50) {
      setScrolled(true);
    } else {
      setScrolled(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", toggleVisibility);
    return () => {
      window.removeEventListener("scroll", toggleVisibility);
    };
  }, []);



  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    return "/assets/images/product-defaultImage.webp";
  };


  const getImageUrls = async (services) => {
    let urlsObject = {};
    await Promise.all(services.map(async (service) => {

      if (service?.images[0]) {
        try {
          const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: service?.images[0],
          });
          const img_url = await res.data;

          if (img_url) {
            urlsObject[service.service_id] = img_url;
            serviceImageUrls[service.service_id] = img_url;
          }
        } catch (error) {
          console.error('Error fetching image URL:', error);
        }
      }
    }));
  }

  const handleSearchResults = async (results) => {
    setLastEvaluatedKey(null);
    setFilteredServices([])
    await getImageUrls(results);
    setFilteredServices(results);
  };
  
  useEffect(() => {
 
    if (searchQuery.trim().length === 0) {
      setFilteredServices()
      setLastEvaluatedKey(null)
      fetchMoreServices()
    }
  }, [searchQuery]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-bme_grey relative max-w-bme mx-auto">
      {/* Left Sidebar (Filters) */}
      <div
        className={`md:w-1/4 pt-4 md:p-4 bg-bme_white border-r max-h-[80vh] h-full flex flex-col md:block gap-2 items-center justify-center md:h-screen md:overflow-y-auto md:sticky ${scrolled ? 'md:top-24' : 'md:top-32'
          } rounded-md md:ml-1/4 transition-all duration-300 ease-in-out`}
      >
        <h3 className="text-lg font-semibold mb-4 hidden md:block">Filters</h3>

        {/* Search Bar */}
        <div className="relative mb-1 md:mb-4 w-[90vw] md:w-auto">
          <SearchComponent
            searchKeys={['company_name', 'title', 'category']}
            onQueryChange={(setQuery) => setSearchQuery(setQuery)}
            onSearchResults={handleSearchResults}
            searchQuery={searchQuery}
            endpoint='/searchServices'
            command='searchServices'
            placeholder='Search services ..'
            showCount={true}
          />
        </div>

        {/* Category Filter */}
        <CategoryFilter
          product_category_data={product_category_data}
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
        />
      </div>

      {/* Right Section (Service Listings) */}
      <div className="md:w-3/4 p-4 mb-20 pb-32">
        {loading && (<Loader />)}
        {filteredServices?.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {filteredServices?.map((service) => (
                <div
                  key={service.service_id}
                  className="bg-bme_white bme-input rounded-lg dark:border shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015] cursor-pointer"
                  onClick={() => navigateToServiceDetails(service.service_id)}
                >
                  <img
                    src={serviceImageUrls[service.service_id] || setDefaultImage(service?.images[0])}
                    alt={service.title}
                    onContextMenu={(e) => e.preventDefault()}
                    onError={(e) => e.target.src = '/assets/images/service-defaultImage.webp'}
                    className="w-full h-48 object-contain mb-4 p-2"
                  />
                  <div className="p-4">

                    <h4 className="text-h1 font-semibold">
                      <SearchQueryHighlighter text={service.title} query={searchQuery} maxLength={25} />
                    </h4>
                    <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => navigateToCompanyDetails(service.company_id)}>
                      <span className="font-bold">
                        <SearchQueryHighlighter text={service.company_name} query={searchQuery} maxLength={25} />
                      </span>

                      <span className="text-sm text-text_grey -mt-1">
                        <SearchQueryHighlighter text={service.company_category} query={searchQuery} />
                      </span>
                    </div>
                    <SearchQueryHighlighter text={service.description} query={searchQuery} maxLength={30} />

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
                          e.stopPropagation();
                          navigateToServiceEnquiries(service.service_id)
                        }}
                      >
                        All enquiries
                      </button>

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

          <div className="flex justify-center items-center h-[70vh]">
            {!loading && (
              <p className="text-text_grey">No services found</p>
            )}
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