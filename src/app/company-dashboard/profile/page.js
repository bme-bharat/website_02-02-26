'use client'
import React, { useContext, useEffect, useLayoutEffect, useState } from "react";
import { IoIosLogOut } from "react-icons/io";
import { toast } from "react-toastify";
import { MdOutlineDelete } from "react-icons/md";
import { GrPowerReset } from "react-icons/gr";
import apiClient from "@/app/utils/apiClient";
import Loader from "@/app/components/Loader";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { RiVerifiedBadgeFill } from "react-icons/ri";
import ToggleThemeButton from "@/app/utils/ToggleThemeButton";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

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
  const [selectedService, setSelectedService] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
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

  const confirmLogout = () => {
    handleLogoutUserSession()
    logout()
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm('Are you sure you want to logout?');

    if (confirmLogout) {
      logout()
    }
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const handleDelete = async () => {
    router.push('/company-dashboard/profile/delete_account')
   
  };

  // preview zoom in out starts here ✅

  const openModal = (imageUrl, fileKey) => {
    if (!imageUrl || !fileKey) {
      return
    }
    setModalImage(imageUrl || '/assets/images/company-defaultImage.jpg');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
    setZoomLevel(1);
    setImagePosition({ top: 0, left: 0 });
    setIsDragging(false);
  };

  const resetbtn = () => {
    setZoomLevel(1);
    setImagePosition({ top: 0, left: 0 });
    setIsDragging(false)
  }

  const handleZoom = (increment) => {
    setZoomLevel(prevZoom => Math.min(Math.max(prevZoom + increment, 1), 3));
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartCoords({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const deltaX = e.clientX - startCoords.x;
      const deltaY = e.clientY - startCoords.y;
      setImagePosition(prevPosition => ({
        top: prevPosition.top + deltaY,
        left: prevPosition.left + deltaX,
      }));
      setStartCoords({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // preview zoom in out ends here ✅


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
    <Loader />
  }

  return (
<div className="p-4 sm:p-6 flex justify-center bg-bme_grey min-h-screen">
  <div className="max-w-5xl w-full bg-bme_white rounded-2xl shadow-xl p-6 sm:p-8 relative">
    {loading && <Loader />}

    {/* Theme Toggle */}
    {/* <div className="absolute top-4 right-4">
      <ToggleThemeButton />
    </div> */}

    {/* Profile Header */}
    <div className="flex flex-col items-center mb-8">
      <div
        className="flex justify-center items-center pt-2 cursor-pointer"
        onClick={() => openModal(imageUrl)}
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
        <h2 className="text-xl sm:text-2xl font-semibold text-center text-text_grey mt-3">
          {companyData.company_name}{" "}
          <span className="text-sm sm:text-base text-text_grey font-normal">
            ({companyData.category || "Not Specified"})
          </span>
        </h2>
      )}
    </div>

    {/* Company Info Grid */}
    {companyData && (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Left Column */}
        <div className="bg-bme_grey p-5 rounded-xl shadow-sm space-y-3">
          {[
            ["Email ID", companyData.company_email_id, companyData.is_email_verified],
            ["Category", companyData.category],
            ["Company description", companyData.company_description]
          ].map(([label, value, verified], idx) => (
            <div key={idx} className="flex flex-wrap items-start gap-2">
              <span className="font-semibold w-32 sm:w-36 shrink-0">{label}</span>
              <span>:</span>
              <span className="flex-1 break-words flex items-center gap-1">
                {value || "Not Specified"}
                {verified && <RiVerifiedBadgeFill className="text-green-500" />}
              </span>
            </div>
          ))}
        </div>

        {/* Right Column */}
        <div className="bg-bme_grey p-5 rounded-xl shadow-sm space-y-3">
          {[
            ["CIN / Business registration number", companyData.business_registration_number],
            ["Business phone no.", companyData.company_contact_number, true],
            ["Company address", `${companyData.company_located_city || "Not Specified"}, ${companyData.company_located_state || "Not Specified"}`]
          ].map(([label, value, verified], idx) => (
            <div key={idx} className="flex flex-wrap items-start gap-2">
              <span className="font-semibold w-44 sm:w-48 shrink-0">{label}</span>
              <span>:</span>
              <span className="flex-1 break-words flex items-center gap-1">
                {value || "Not Specified"}
                {verified && <RiVerifiedBadgeFill className="text-green-500" />}
              </span>
            </div>
          ))}
        </div>
      </div>
    )}

    {/* Brochure Button */}
    {companyData?.brochureKey && (
      <div className="flex justify-center mb-6">
        <button
          className="custom-btn px-5 py-2 text-sm sm:text-base hover:bg-bme_blue hover:text-white"
          onClick={() => handleBrochure(companyData?.brochureKey)}
        >
          View Catalogue
        </button>
      </div>
    )}

    {/* Products Section */}
    <hr className="my-6" />
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-3">
      <h2 className="font-bold text-lg sm:text-xl">Select company products</h2>
      <button
        type="button"
        onClick={() => router.push('/company-dashboard/product/post')}
        className="custom-btn px-4 py-2 text-sm sm:text-base hover:bg-bme_blue hover:text-white"
      >
        + Add Product
      </button>
    </div>
    <select
      onChange={(e) => navigateToProductDetails(e.target.value)}
      className="w-full border rounded-lg p-2 mb-6 bme-input text-sm sm:text-base"
    >
      <option value="">Select a product</option>
      {myProducts?.length > 0
        ? myProducts.map((product) => (
            <option key={product.product_id} value={product.product_id}>
              {product.title}
            </option>
          ))
        : <option disabled>No products available</option>}
    </select>

    {/* Services Section */}
    <hr className="my-6" />
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-3">
      <h2 className="font-bold text-lg sm:text-xl">Select company services</h2>
      <button
        type="button"
        onClick={() => router.push('/company-dashboard/service/post')}
        className="custom-btn px-4 py-2 text-sm sm:text-base hover:bg-bme_blue hover:text-white"
      >
        + Add Services
      </button>
    </div>
    <select
      onChange={(e) => navigateToServiceDetails(e.target.value)}
      className="w-full border rounded-lg p-2 mb-6 bme-input text-sm sm:text-base"
    >
      <option value="">Select a service</option>
      {myServices?.length > 0
        ? myServices.map((service) => (
            <option key={service.service_id} value={service.service_id}>
              {service.title}
            </option>
          ))
        : <option disabled>No services available</option>}
    </select>

    {/* Action Buttons */}
    <hr className="my-6" />
    <div className="flex flex-wrap gap-3 mt-4">
      <button onClick={handleEditCompanyProfile} className="custom-btn px-5 py-2">Edit profile</button>
      <button onClick={() => router.back()} className="custom-btn px-5 py-2">Back</button>
    </div>
    <div className="flex flex-wrap gap-3 mt-3">
      <button onClick={handleDelete} className="flex items-center custom-btn text-red-600 px-5 py-2">
        <MdOutlineDelete className="mr-2" /> Delete account
      </button>
      <button onClick={handleLogout} className="flex items-center custom-btn text-red-600 px-5 py-2">
        <IoIosLogOut className="mr-2" /> Sign Out
      </button>
    </div>

    {/* Footer */}
    <div className="mt-8 text-center">
      <p
        onClick={() => router.push('/release-note')}
        className="text-sm text-bme_blue hover:underline cursor-pointer"
      >
        version {process.env.NEXT_PUBLIC_VERSION}
      </p>
    </div>
  </div>
  <CustomToastContainer />
</div>



  );
};

export default CompanyProfile;