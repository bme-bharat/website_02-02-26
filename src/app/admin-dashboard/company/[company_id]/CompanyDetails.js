'use client'
import React, { useCallback, useContext, useEffect, useLayoutEffect, useState } from "react";
import { GrPowerReset } from "react-icons/gr";
import { useRouter } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import CompanyProducts from "@/app/components/Profile/CompanyProducts";
import UserForums from "@/app/components/Profile/UserForums";
import CompanyJobs from "@/app/components/Profile/CompanyJobs";
import UserResources from "@/app/components/Profile/UserResources";
import { AuthContext } from "@/app/context/AuthContext";
import { formatDate } from "@/app/utils/formatDate";
import CompanyServices from "@/app/components/Profile/CompanyServices";
import UserSessionHistoryTrack from "@/app/components/userSession/UserSessionHistoryTrack";
import { FaShareAlt } from "react-icons/fa";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

const CompanyDetails = ({ company_id }) => {
  const router = useRouter();
  const [imageUrls, setImageUrls] = useState({});

  const { user } = useContext(AuthContext)
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const [trackHistoryModalOpen, setTrackHistoryModalOpen] = useState(false);

  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
  const [activeTab, setActiveTab] = useState('products');
  const [loading, setLoading] = useState(false)
  const [modalLoading, setModalLoading] = useState(true);

  const [company, setCompany] = useState({});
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

  const fetchCompanyDetails = async (company_id) => {
    setLoading(true);
    try {
      const response = await apiClient.post("/getCompanyDetails", {
        command: "getCompanyDetails",
        company_id: company_id,
      });
      let company = []
      if (response.data.status === "success") {
        company = response.data.status_message || [];
      }
      setCompany(company);
      fetchImageUrls(company)
    } catch (error) {
      console.error("Error fetching company details:", error);
      setCompany([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchImageUrls = async (company) => {
    const urlsObject = {};
    const allFileKeys = [company?.fileKey].filter(Boolean);

    if (!allFileKeys?.length) {
      setLoading(false);
      return;
    }

    await Promise.all(
      allFileKeys.map(async (fileKey) => {
        setLoading(true);
        try {
          const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: fileKey,
          });
          const imgUrl = res.data;
          if (imgUrl) {
            urlsObject[fileKey] = imgUrl;
          }
        } catch (error) {
          console.error("Error fetching image URL:", error);
        } finally {
          setLoading(false);
        }
      })
    );
    setImageUrls(urlsObject);
  };

  useEffect(() => {
    if (company_id) {
      fetchCompanyDetails(company_id);
    }
  }, [company_id]);

  useEffect(() => {
    setTimeout(() => {
      setModalLoading(false)
    }, 1000);
  }, [])

  if (loading) {
    return <Loader />
  }


  const handleBrochure = async (brochureKey) => {
    try {
      const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
        key: brochureKey,
      });

      if (response.data) {
        window.open(response.data, '_blank', 'noopener,noreferrer');
      } else {
        console.error("Invalid response data:", response.data);
      }
    } catch (error) {
      console.error("Error fetching brochure URL:", error);
    }
  };

  // track history modal
  const openTrackHistoryModal = (data) => {
    setTrackHistoryModalOpen(true);
  }

  // modal for image preview with zoom in and out starts here ✅
  const openModal = (imageUrl, fileKey) => {
    if (!imageUrl || !fileKey) {
      return
    }
    setModalImage(imageUrl);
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
    if (zoomLevel > 1) {        // drag only when zoomed in
      setIsDragging(true);
      setStartCoords({ x: e.clientX, y: e.clientY });
    }
  };


  const handleMouseMove = (e) => {
    if (zoomLevel > 1 && isDragging) {   // drag only when zoomed
      const deltaX = e.clientX - startCoords.x;
      const deltaY = e.clientY - startCoords.y;

      setImagePosition(prev => ({
        top: prev.top + deltaY,
        left: prev.left + deltaX,
      }));

      setStartCoords({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };


  // admin copy from here


  const handleApprove = (company) => {
    // Show confirmation dialog
    const confirmApprove = window.confirm(`Are you sure you want to approve ${company.company_name}?`);

    if (confirmApprove) {
      setLoading(true);
      apiClient.post('https://5kh43xmxxl.execute-api.ap-south-1.amazonaws.com/dev/approveOrRejectCompany', {
        command: "approveOrRejectCompany",
        bme_Admin_email_id: "bmebharat@gmail.com",
        company_id: company.company_id,
        admin_approval: "Approved",
      })
        .then((res) => {
          if (res.data.status === "success") {
            toast.success("This company Approved");
            router.push('/admin-dashboard/company')
          } else {
            toast.error(res.data.errorMessage);
          }
        }).finally(() => {
          setLoading(false);
        });
    }
  };

  const handleNavigateToEdit = (company) => {
    const companyDataEncoded = encodeURIComponent(JSON.stringify(company));
    const imageUrl = imageUrls[company?.fileKey] || `/assets/images/company-defaultImage.jpg`
    const imageUrlEncoded = encodeURIComponent(imageUrl);

    router.push(`/admin-dashboard/company/edit/?companyData=${companyDataEncoded}&imageUrl=${imageUrlEncoded}`);
  }

  const handleReject = (company) => {
    // Show confirmation dialog
    const confirmReject = window.confirm(`Are you sure you want to reject ${company.company_name}?`);

    if (confirmReject) {
      setLoading(true);
      apiClient.post('https://5kh43xmxxl.execute-api.ap-south-1.amazonaws.com/dev/approveOrRejectCompany', {
        command: "approveOrRejectCompany",
        bme_Admin_email_id: "bmebharat@gmail.com",
        company_id: company.company_id,
        admin_approval: "Rejected",
      })
        .then((res) => {
          if (res.data.status === "success") {
            // toast.success(`The company Rejected: ${company.company_name}`);
            handleDelete(company);
          } else {

            handleDelete(company);
            toast.error(res.data.errorType, res.data.errorMessage);
          }
        });
    }
  };

  const handleDelete = async (company) => {
    const fullPhoneNumber = company.company_contact_number;
    try {
      const res = await apiClient.post('/delete_account_dev', {
        command: 'delete_account_dev',
        user_phone_number: fullPhoneNumber,
      });

      if (res.data.status === 'success') {
        toast.success(res.data.status_message);
        router.back();
      } else {
        toast.error(res.data.errorMessage);
      }
    } catch (error) {
      console.error('Error in handleDelete:', error);
      toast.error('An error occurred while deleting your account.');
    }
  };


  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    return "/assets/images/company-defaultImage.jpg";
  };

  const SharePost = ({ item }) => {
    const postUrl = `${window.location.origin}/company/${item?.company_id}/${company.company_name}`; // Declare postUrl outside of JSX
    return (
      <div className="flex space-x-2 items-center justify-center">
        <FaShareAlt
          onClick={() => {
            navigator.clipboard.writeText(postUrl).then(() => {
              toast.info("Link copied to clipboard!"); // Toast notification
            }).catch((error) => {
              console.error("Failed to copy link: ", error);
            });
          }}
          className="text-text_grey cursor-pointer"
        />
        <LinkedinShareButton url={postUrl} title={item?.title}>
          <LinkedinIcon size={22} round />
        </LinkedinShareButton>
        <FacebookShareButton url={postUrl} quote={item?.title}>
          <FacebookIcon size={22} round />
        </FacebookShareButton>
        <WhatsappShareButton url={postUrl} title={item?.title}>
          <WhatsappIcon size={22} round />
        </WhatsappShareButton>
        <TwitterShareButton url={postUrl} title={item?.title}>
          <TwitterIcon size={22} round />
        </TwitterShareButton>

      </div>
    );
  };
  // admin extra ends here

  if (company) {
    return (
     <div className="relative">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-0">
          <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-0">
          {/* Main Card */}
        <div className="bg-white dark:bg-gray-800
              w-full max-w-[1600px] mx-auto
              overflow-hidden transition-colors duration-300
              min-h-[calc(100vh-64px)]
              relative">
              {/* Vertical Divider */}
            <div className="hidden lg:block absolute top-0 bottom-0 left-[35%] w-px bg-gray-300" />

              {/* Main Content with Two Columns */}
              <div className="flex flex-col lg:flex-row items-stretch">
                {/* Left Column - 30% with all company info */}
                <div className="w-full lg:w-[35%] h-full p-5 pt-1 border-b lg:border-b-0">
                  {/* Top Header with Back and Share */}
                  <div className="flex justify-between items-center mb-6 pb-2">
                    {/* Back Button - Left */}
                    <button
                      className="flex items-center gap-2 text-gray-600 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 px-3 py-1.5 rounded-md transition-all duration-200 group"
                      onClick={() => router.back()}
                    >
                      <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                      <span className="font-medium">Back</span>
                    </button>

                    {/* Share Button - Right with Hover Effect */}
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
                        <SharePost item={company} />
                      </div>
                    </div>
                  </div>

                  {/* Company Profile Image and Name */}
                  <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                      <div
                        className="cursor-pointer transform hover:scale-105 transition-transform duration-200"
                        onClick={() => openModal(imageUrls[company?.fileKey], company.fileKey)}
                      >
                        <UserProfileImage
                          fileKey={company.fileKey}
                          imageUrl={imageUrls[company.fileKey]}
                          name={company.company_name}
                          size={150}
                          fontSize={70}
                          className="rounded-xl border-4 border-white dark:border-gray-800 shadow-lg"
                        />
                      </div>
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {company.company_name || "N/A"}
                    </h1>
                    <p className="text-lg text-blue-600 dark:text-blue-400 font-medium mb-4">
                      {company?.category}
                    </p>

                    {/* Location Badges */}
                    <div className="flex flex-wrap justify-center gap-3 mb-6">
                      {company.company_located_city && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {company.company_located_city}
                        </span>
                      )}
                      {company.company_located_state && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full text-sm font-medium">
                          {company.company_located_state}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Company Details */}
                  <div className="space-y-6">
                    {/* Contact Information */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-5 transition-colors duration-300">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        Contact Information
                      </h3>

                      <div className="space-y-4">
                        {company.company_address && (
                          <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Address</p>
                              <p className="text-gray-600 dark:text-gray-400 text-sm">{company.company_address}</p>
                            </div>
                          </div>
                        )}

                        {company.Website && (
                          <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9m0 9a9 9 0 01-9-9m9 9c0 5-4 9-9 9s-9-4-9-9m9-9a9 9 0 00-9 9" />
                            </svg>
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Website</p>
                              <a
                                href={company.Website.startsWith("http") ? company.Website : `https://${company.Website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline transition-colors text-sm"
                              >
                                {company.Website}
                              </a>
                            </div>
                          </div>
                        )}

                        {company?.Email && (
                          <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Email</p>
                              <a
                                href={`mailto:${company.Email}`}
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline transition-colors text-sm"
                              >
                                {company.Email}
                              </a>
                            </div>
                          </div>
                        )}

                        {company?.business_phone_no && (
                          <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</p>
                              <a
                                href={`tel:${company.business_phone_no}`}
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline transition-colors text-sm"
                              >
                                {company.business_phone_no}
                              </a>
                            </div>
                          </div>
                        )}

                        {company?.company_contact_number && (
                          <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-gray-400 dark:text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Number</p>
                              <a
                                href={`tel:${company.company_contact_number}`}
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline transition-colors text-sm"
                              >
                                {company.company_contact_number}
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Company Description */}
                    {company.company_description && (
                      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-5 transition-colors duration-300">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          About Company
                        </h3>
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">
                          {company.company_description}
                        </p>
                      </div>
                    )}

                    {/* Business Registration */}
                    {company?.cin_business_registration || company?.business_registration_number && (
                      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-5 transition-colors duration-300">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Business Registration
                        </h3>
                        {company.cin_business_registration && (
                          <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">
                            CIN: {company.cin_business_registration}
                          </p>
                        )}
                        {company.business_registration_number && (
                          <p className="text-gray-700 dark:text-gray-300 text-sm">
                            Registration Number: {company.business_registration_number}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Company Info Details */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-5 transition-colors duration-300">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Company Details
                      </h3>

                      <div className="space-y-3">
                        {company.company_created_on && (
                          <div className="flex items-start gap-2">
                            <span className="font-medium text-gray-700 dark:text-gray-300 text-sm w-40 shrink-0">Company Created:</span>
                            <span className="text-gray-600 dark:text-gray-400 text-sm">{formatDate(company.company_created_on)}</span>
                          </div>
                        )}

                        {company.subscription_plan && (
                          <div className="flex items-start gap-2">
                            <span className="font-medium text-gray-700 dark:text-gray-300 text-sm w-40 shrink-0">Subscription Plan:</span>
                            <span className="text-gray-600 dark:text-gray-400 text-sm">{company.subscription_plan}</span>
                          </div>
                        )}

                        {company.subscription_expires_on && (
                          <div className="flex items-start gap-2">
                            <span className="font-medium text-gray-700 dark:text-gray-300 text-sm w-40 shrink-0">Subscription Expires:</span>
                            <span className="text-gray-600 dark:text-gray-400 text-sm">{formatDate(company.subscription_expires_on)}</span>
                          </div>
                        )}

                        {(company.last_seen || company.company_created_on) && (
                          <div className="flex items-start gap-2">
                            <span className="font-medium text-gray-700 dark:text-gray-300 text-sm w-40 shrink-0">Last Visited:</span>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-600 dark:text-gray-400 text-sm">
                                {company.last_seen ? formatDate(company.last_seen) : company.company_created_on ? formatDate(company.company_created_on) : 'Not specified'}
                              </span>
                              <button
                                onClick={openTrackHistoryModal}
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline transition-colors text-sm"
                              >
                                Track history
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                      {company?.brochureKey && (
                        <button
                          className="flex items-center justify-center gap-2 px-4 py-3 
                          bg-white dark:bg-gray-800 text-[#075cab] dark:text-blue-400
                          rounded-lg font-medium shadow-sm border border-[#075cab] dark:border-blue-400
                          transition-colors 
                          hover:bg-[#075cab] dark:hover:bg-blue-600 hover:text-white dark:hover:text-white w-full"
                          onClick={() => handleBrochure(company.brochureKey)}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          View Brochure
                        </button>
                      )}

                      {/* Admin/Company Actions */}
                      <div className="flex flex-col gap-2">
                        {company.admin_approval !== "Approved" && (
                          <button
                            className="flex items-center justify-center gap-2 px-4 py-3 
                            bg-green-600 dark:bg-green-700 text-white
                            rounded-lg font-medium shadow-sm
                            transition-colors hover:bg-green-700 dark:hover:bg-green-600 w-full"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleApprove(company)
                            }}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Approve Company
                          </button>
                        )}

                        <button
                          className="flex items-center justify-center gap-2 px-4 py-3 
                          bg-blue-400 dark:bg-blue-500 text-white
                          rounded-lg font-medium shadow-sm
                          transition-colors hover:bg-blue-500 dark:hover:bg-blue-600 w-full"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleNavigateToEdit(company)
                          }}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit Company
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column - 65% with Navbar */}
                <div className="w-full lg:w-[65%] flex flex-col">
                  {/* Navigation Tabs */}
                  <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="flex gap-2 px-4 pt-4 overflow-x-auto whitespace-nowrap scrollbar-hide" aria-label="Tabs">
                      <button
                        onClick={() => setActiveTab('products')}
                        className={`shrink-0 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${activeTab === 'products'
                          ? 'border-b-2 border-blue-500 '
                          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                      >
                        Products
                      </button>
                      <button
                        onClick={() => setActiveTab('services')}
                        className={`shrink-0 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${activeTab === 'services'
                          ? 'border-b-2 border-blue-500 '
                          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                      >
                        Services
                      </button>
                      <button
                        onClick={() => setActiveTab('forums')}
                        className={`shrink-0 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${activeTab === 'forums'
                          ? 'border-b-2 border-blue-500 '
                          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                      >
                        Forums
                      </button>
                      <button
                        onClick={() => setActiveTab('jobs')}
                        className={`shrink-0 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${activeTab === 'jobs'
                          ? 'border-b-2 border-blue-500 '
                          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                      >
                        Jobs
                      </button>
                      <button
                        onClick={() => setActiveTab('resources')}
                        className={`shrink-0 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${activeTab === 'resources'
                          ? 'border-b-2 border-blue-500 '
                          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                      >
                        Resources
                      </button>
                    </nav>
                  </div>
                  {/* Tab Content Area */}
                  <div className="p-6">
                    <div className={`transition-opacity duration-300 ${modalLoading ? 'opacity-0' : 'opacity-100'}`}>
                      {activeTab === 'products' && (
                        <CompanyProducts company_id={company.company_id} />
                      )}
                      {activeTab === 'services' && (
                        <CompanyServices company_id={company.company_id} />
                      )}
                      {activeTab === 'forums' && (
                        <UserForums user_id={company.company_id} />
                      )}
                      {activeTab === 'jobs' && (
                        <CompanyJobs company_id={company.company_id} />
                      )}
                      {activeTab === 'resources' && (
                        <UserResources user_id={company.company_id} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/*  modal */}
          {/* Modal with API-fetched data */}
          {trackHistoryModalOpen && (
            <div className="fixed  inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
              <div className="bg-bme_white rounded-lg max-w-xl w-full p-6 overflow-hidden h-[80vh]">
                <UserSessionHistoryTrack setTrackHistoryModalOpen={setTrackHistoryModalOpen} user_id={company_id} />
              </div>
            </div>
          )}
          {/* modal for image preview with zoom in and out starts here ✅ */}

          {isModalOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <div className="relative">
                <img
                  src={modalImage}
                  alt="Enlarged view"
                  onDragStart={(e) => e.preventDefault()}

                  onContextMenu={(e) => e.preventDefault()}
                  style={{
                    transform: `scale(${zoomLevel})`,
                    transition: 'transform 0.3s',
                    width: '90vw',
                    height: '90vh',
                    objectFit: 'contain',
                    position: 'relative',
                    top: imagePosition.top,
                    left: imagePosition.left,
                  }}
                  className="cursor-pointer"
                  onMouseDown={handleMouseDown}
                />
                <button
                  className="absolute top-4 right-4 text-[35px] text-white  text-2xl"
                  onClick={closeModal}
                >
                  &times;
                </button>
                <div className="md:absolute md:bottom-4 hidden md:left-1/2 md:transform md:-translate-x-1/2 md:flex md:space-x-4">
                  <button
                    onClick={() => handleZoom(0.2)}
                    className="bg-bme_white  px-2 py-1 rounded shadow"
                  >
                    Zoom In +
                  </button>
                  <button
                    onClick={() => handleZoom(-0.2)}
                    className="bg-bme_white  px-2 py-1 rounded shadow"
                  >
                    Zoom Out -
                  </button>
                  <button
                    onClick={() => resetbtn()}
                    className="bg-bme_white  px-2 py-1 rounded shadow"
                  >
                    <GrPowerReset />
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* modal for image preview with zoom in and out starts here ✅ */}
          <CustomToastContainer />
        </div>
      </div>
    );
  } else {
    return (
      <div className="flex flex-col items-center justify-center mt-10 gap-2 h-[80vh]">
        <p className='m-0 '>No company profile available.</p>

        <button onClick={() => {
          router.push('/admin-dashboard/company')
        }} className='custom-btn'>All companies</button>
      </div>
    );
  }
};

export default CompanyDetails;