'use client'
import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import apiClient from "@/app/utils/apiClient";
import Loader from "@/app/components/Loader";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { RiVerifiedBadgeFill } from "react-icons/ri";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import CompanyMyPostedJobs from "../jobs/my-jobs/[company_id]/CompanyMyPostedJobLists";
import MyUserForumList from "@/app/components/Forum/MyForumList";
import MyResourceList from "@/app/components/Resource/MyResourceList";
import ServiceList from "../service/my-service-list/[company_id]/my_service_list";
import MyproductList from "../product/my-product-list/[company_id]/my_product_list";
import MyServiceEnquiryList from "../service/my-enquiry-list/[company_id]/my_enquiry_list";
import ImageZoomModal from "@/app/utils/ImageZoomModal"; // Import the modal component

const CompanyProfile = () => {
  const router = useRouter();
  const { user, logout } = useContext(AuthContext);
  const [productImages, setProductImages] = useState([]);
  const [serviceImages, setServiceImages] = useState([]);
  const [imageUrl, setImageUrl] = useState("");
  const [companyData, setCompanyData] = useState(null);
  const [myProducts, setMyProducts] = useState([]);
  const [myServices, setMyServices] = useState([]);
  const companyId = user ? user.company_id : null;
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [activeSection, setActiveSection] = useState('jobs');

  useEffect(() => {
    if (!user) {
      logout()
      return <Loader />
    }
  }, [user]);

  useEffect(() => {
    if (companyId) {
      fetchProfile(companyId);
      fetchMyproducts(companyId)
      fetchMyServices(companyId)
    }
  }, [companyId]);
  

  const fetchProfile = async (companyId) => {
    setLoading(true);
    try {
      const response = await apiClient.post("/getCompanyDetails", {
        command: "getCompanyDetails",
        company_id: companyId,
      });
      if (response.data.status === "success") {
        const profileData = response.data.status_message;
        setCompanyData(profileData);

        const productImageUrls = await Promise.all(
          (profileData.products || []).map(async (product) => {
            if (product.product_image) {
              try {
                const imgResponse = await apiClient.post(
                  process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                  {
                    command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                    key: product.product_image,
                  }
                );
                return imgResponse.data || '/assets/images/defaultImage.jpg';
              } catch {
                return '/assets/images/defaultImage.jpg';
              }
            }
            return '/assets/images/defaultImage.jpg';
          })
        );
        setProductImages(productImageUrls);

        const serviceImageUrls = await Promise.all(
          (profileData.products || []).map(async (service) => {
            if (service.service_image) {
              try {
                const imgResponse = await apiClient.post(
                  process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                  {
                    command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                    key: service.service_image,
                  }
                );
                return imgResponse.data || '/assets/images/defaultImage.jpg';
              } catch {
                return '/assets/images/defaultImage.jpg';
              }
            }
            return '/assets/images/defaultImage.jpg';
          })
        );
        setServiceImages(serviceImageUrls);

        if (profileData.fileKey) {
          const imgResponse = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: profileData.fileKey,
          });
          setImageUrl(imgResponse.data || setDefaultImage(profileData?.fileKey));
        }
      } else {
        toast.error(
          "Failed to fetch company details: " + response.data.status_message
        );
      }
    } catch (error) {
      console.error(
        "An error occurred while fetching your profile. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchMyproducts = async (company_id) => {
    let products = []
    try {
      const res = await apiClient.post("/getProductsByCompanyId", {
        command: "getProductsByCompanyId",
        company_id: company_id,
        limit: 40
      });

      const productData = res.data.response || [];
      const sortedproducts = productData.sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
      });
      products = sortedproducts
      setMyProducts(products)
    } catch (error) {
      console.error("Error fetching products:", error);
      setMyProducts([])
    };
  }

  const fetchMyServices = async (company_id) => {
    let services = []
    try {
      const res = await apiClient.post("/getServicesByCompanyId", {
        command: "getServicesByCompanyId",
        company_id: company_id,
        limit: 40
      });

      const serviceData = res.data.response || [];
      const sortedservices = serviceData.sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
      });
      services = sortedservices
      setMyServices(services)
    } catch (error) {
      console.error("Error fetching services:", error);
      setMyServices([])
    };
  }

  const handleBrochure = async (brochureKey) => {
    setLoading(true)
    try {
      const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
        key: brochureKey,
      });
      if (response.data) {
        window.open(response.data, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      console.error("Error fetching brochure URL:", error);
    } finally {
      setLoading(false)
    }
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm('Are you sure you want to Signout?');
    if (confirmLogout) {
      logout()
    }
  };

  const handleDelete = async () => {
    router.push('/company-dashboard/profile/delete_account')
  };

  // Open modal function
  const openModal = (imageUrl, fileKey) => {
    if (!imageUrl || !fileKey) {
      return;
    }
    setModalImage(imageUrl || '/assets/images/company-defaultImage.jpg');
    setModalOpen(true);
  };

  // Close modal function
  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
  };

  //handling default images
  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    return "/assets/images/company-defaultImage.jpg";
  };

  const navigateToProductDetails = (product_id) => {
    router.push(`/company-dashboard/product/${product_id}`);
  }

  const navigateToServiceDetails = (service_id) => {
    router.push(`/company-dashboard/service/${service_id}`);
  }

  const handleEditCompanyProfile = () => {
    const companyDataEncoded = encodeURIComponent(JSON.stringify(companyData));
    const productImagesEncoded = encodeURIComponent(JSON.stringify(productImages));
    const serviceImagesEncoded = encodeURIComponent(JSON.stringify(serviceImages));
    const imageUrlEncoded = encodeURIComponent(imageUrl);

    router.push(`/company-dashboard/profile/edit/?companyData=${companyDataEncoded}&productImages=${productImagesEncoded}&serviceImages=${serviceImagesEncoded}&imageUrl=${imageUrlEncoded}`);
  }

  if (loading) {
    return <Loader />
  }

  return (
    <div className="flex justify-center bg-bme_white min-h-screen">
      <div className="w-full bg-bme_white shadow-xl relative">
        {loading && <Loader />}

        {/* Main Container with Two Columns Split by Line */}
        <div className="bg-bme_white">
          <div className="flex flex-col md:flex-row">
            {/* Left Column - 30% - Profile & Company Info */}
            <div className="w-full mb md:w-[30%] p-5 border-r-0 md:border-r border-gray-300">
              {/* Profile Header with Edit Button */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex flex-col items-center flex-1" style={{position:"relative",left:"20px"}}>
                  <div
                    className="flex justify-center items-center pt-2 cursor-pointer mb-2"
                    onClick={() => openModal(imageUrl,companyData?.fileKey)}
                  >
                    <UserProfileImage
                      fileKey={companyData?.fileKey}
                      imageUrl={imageUrl}
                      name={companyData?.company_name}
                      size={120}
                      fontSize={40}
                    />
                  </div>
                  {companyData && (
                    <div className="text-center mt-3">
                      <h2 className="text-xl sm:text-2xl font-semibold text-text_grey">
                        {companyData.company_name}
                      </h2>
                      <p className="text-sm text-text_grey mt-1">
                        ({companyData.category || "Not Specified"})
                      </p>
                    </div>
                  )}
                </div>
                
                {/* Edit Profile Button - Top Right */}
                <button 
                  onClick={handleEditCompanyProfile}
                  className="custom-btn text-xs " style={{position:"relative", bottom:"12px",fontSize:"14px"}}
                >
                  Edit
                </button>
              </div>

              {/* Company Info */}
              {companyData && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    {[
                      ["Email ID", companyData.company_email_id, companyData.is_email_verified],
                      ["Company description", companyData.company_description],
                      ["CIN / Business registration number", companyData.business_registration_number],
                      ["Business phone no.", companyData.company_contact_number, true],
                      ["Company address", `${companyData.company_located_city || "Not Specified"}, ${companyData.company_located_state || "Not Specified"}`]
                    ].map(([label, value, verified], idx) => (
                      <div key={idx} className="flex flex-wrap items-start gap-2">
                        <span className="font-semibold w-44 sm:w-48 shrink-0 text-sm">{label}</span>
                        <span>:</span>
                        <span className="flex-1 break-words flex items-center gap-1 text-sm">
                          {value || "Not Specified"}
                          {verified && <RiVerifiedBadgeFill className="text-green-500" />}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Brochure Button */}
                  {companyData?.brochureKey && (
                    <div className="flex justify-center mt-4">
                      <button
                        className="custom-btn px-5 py-2 text-sm hover:bg-bme_blue hover:text-white w-full"
                        onClick={() => handleBrochure(companyData?.brochureKey)}
                      >
                        View Catalogue
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column - 70% - Content Area with Bottom Navigation */}
            <div className="w-full md:w-[70%]  flex flex-col">
              <div className="bg-white flex-1">
                {/* Compact Navigation Bar */}
                <div className="px-6 ">
                  <div className="flex gap-2 px-4 pt-4 overflow-x-auto whitespace-nowrap scrollbar-hide">
                    <button
                      onClick={() => setActiveSection('jobs')}
                      className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                        activeSection === 'jobs' 
                          ? 'text-blue-700' 
                          : 'text-gray-600 hover:text-blue-600'
                      }`}
                    >
                      <span className="font-medium text-sm">My Jobs</span>
                      {activeSection === 'jobs' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
                      )}
                    </button>

                    <button
                      onClick={() => setActiveSection('posts')}
                      className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                        activeSection === 'posts' 
                          ? 'text-green-700' 
                          : 'text-gray-600 hover:text-green-600'
                      }`}
                    >
                      <span className="font-medium text-sm">My Posts</span>
                      {activeSection === 'posts' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
                      )}
                    </button>

                    <button
                      onClick={() => setActiveSection('products')}
                      className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                        activeSection === 'products' 
                          ? 'text-purple-700' 
                          : 'text-gray-600 hover:text-purple-600'
                      }`}
                    >
                      <span className="font-medium text-sm">My Products</span>
                      {activeSection === 'products' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
                      )}
                    </button>

                    <button
                      onClick={() => setActiveSection('resources')}
                      className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                        activeSection === 'resources' 
                          ? 'text-purple-700' 
                          : 'text-gray-600 hover:text-purple-600'
                      }`}
                    >
                      <span className="font-medium text-sm">My Resources</span>
                      {activeSection === 'resources' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
                      )}
                    </button>

                    <button
                      onClick={() => setActiveSection('services')}
                      className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                        activeSection === 'services' 
                          ? 'text-orange-700' 
                          : 'text-gray-600 hover:text-orange-600'
                      }`}
                    >
                      <span className="font-medium text-sm">My Services</span>
                      {activeSection === 'services' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
                      )}
                    </button>

                    <button
                      onClick={() => setActiveSection('enquiries')}
                      className={`flex flex-col items-center gap-1 px-4 py-3 transition-all duration-200 group relative ${
                        activeSection === 'enquiries' 
                          ? 'text-indigo-700' 
                          : 'text-gray-600 hover:text-indigo-600'
                      }`}
                    >
                      <span className="font-medium text-sm">My Enquiries</span>
                      {activeSection === 'enquiries' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-bme_blue rounded-full"></div>
                      )}
                    </button>
                  </div>
                </div>
                <hr className="border-b border-gray-150 " />

                {/* Dynamic Content Area */}
                <div className="min-h-[600px] ">
                  {activeSection === 'dashboard' && (
                    <div className="flex items-center justify-center min-h-96">
                      <p className="text-text_grey text-lg">Welcome to Company Dashboard</p>
                    </div>
                  )}

                  {activeSection === 'jobs' && (
                    <div className="w-full">
                      <CompanyMyPostedJobs />
                    </div>
                  )}

                  {activeSection === 'posts' && (
                    <div className="w-full">
                      <MyUserForumList />
                    </div>
                  )}

                  {activeSection === 'products' && (
                    <div className="w-full">
                      <MyproductList />
                    </div>
                  )}

                  {activeSection === 'resources' && (
                    <div className="w-full">
                      <MyResourceList/>
                    </div>
                  )}

                  {activeSection === 'services' && (
                    <div className="w-full">
                      <ServiceList />
                    </div>
                  )}

                  {activeSection === 'enquiries' && (
                    <div className="w-full">
                      <MyServiceEnquiryList />
                    </div>
                  )}
                </div>
              </div>

              {/* Back Button and Version */}
              <div className="flex flex-col items-center gap-4 py-6">
                <button onClick={() => router.back()} className="custom-btn px-5 py-2">Back</button>
                <p
                  onClick={() => router.push('/release-note')}
                  className="text-sm text-bme_blue hover:underline cursor-pointer"
                >
                  version {process.env.NEXT_PUBLIC_VERSION}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Image Zoom Modal */}
      <ImageZoomModal
        imageUrl={modalImage}
        isOpen={isModalOpen}
        onClose={closeModal}
        defaultImage="/assets/images/company-defaultImage.jpg"
      />
      
      <CustomToastContainer />
    </div>
  );
};

export default CompanyProfile;