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
    const postUrl = `${window.location.origin}/company/${item?.company_id}`; // Declare postUrl outside of JSX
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
      <div className="min-h-screen p-2 flex items-center justify-center bg-bme_grey max-w-bme mx-auto">

        <div className="max-w-6xl relative w-full bg-bme_white rounded-lg shadow-md p-8">
          <div className="absolute right-5">
            <SharePost item={company} />
          </div>
      

          <div className="flex justify-center items-center" onClick={() => openModal(imageUrls[company?.fileKey], company.fileKey)}>
            <UserProfileImage fileKey={company.fileKey} imageUrl={imageUrls[company.fileKey]} name={company.company_name} size={150} fontSize={70} className="rounded-none" />
          </div>

          <div className="flex flex-col justify-start mb-2">
            <span className="font-bold text-h1">{company.company_name || "N/A"}</span>
            <span className="text-sm text-text_grey -mt-1">{company?.category}</span>
          </div>
          <div className="space-y-4 mb-6">
            <div className="space-y-4">

              {company.Website && (
                <div className="flex justify-start mb-2">
                  <span className="font-bold w-44 shrink-0">Website</span>
                  <span className="mr-1">:</span>
                  <span> {company.Website || "Not Specified"}</span>
                </div>
              )}
              {company.company_contact_number && (
                <div className="flex justify-start mb-2">
                  <span className="font-bold w-44 shrink-0">Contact</span>
                  <span className="mr-1">:</span>
                  <span> {company.company_contact_number || "Not Specified"}</span>
                </div>
              )}
              {company.business_registration_number && (
                <div className="flex justify-start mb-2">
                  <span className="font-bold w-44 shrink-0">Business registration number</span>
                  <span className="">: {company.business_registration_number || "Not Specified"}</span>
                </div>
              )}
              {company.company_email_id && (
                <div className="flex justify-start mb-2">
                  <span className="font-bold w-44 shrink-0">Email</span>
                  <span className="mr-1">:</span>
                  <span> {company.company_email_id || "Not Specified"}</span>
                </div>
              )}

              <div className="flex justify-start mb-2">
                <span className="font-bold w-44 shrink-0">City</span>
                <span className="mr-1">:</span>
                <span> {company.company_located_city || "Not Specified"}</span>
              </div>

              <div className="flex justify-start mb-2">
                <span className="font-bold w-44 shrink-0">State</span>
                <span className="mr-1">:</span>
                <span> {company.company_located_state || "Not Specified"}</span>
              </div>
            </div>

            {company.company_description && (
              <p className="text-justify" style={{ whiteSpace: "pre-wrap" }}>
                {company.company_description || "Not Specified"}
              </p>
            )}

            {company.company_address && (
              <div className="flex justify-start mb-2">
                <span className="font-bold w-44 shrink-0">Address</span>
                <span className="mr-1">:</span>
                <span> {company.company_address || "Not Specified"}</span>
              </div>
            )}
            <hr className="my-4" />


            {company.company_created_on && (
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Company created on</span>
                <span className="mr-1">:</span>
                <span> {formatDate(company.company_created_on) || "Not Specified"}</span>
              </div>
            )}

            {company.subscription_plan && (
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Subscription plan</span>
                <span className="mr-1">:</span>
                <span> {company.subscription_plan || 'Not specified'}</span>
              </div>
            )}

            {company.subscription_expires_on && (
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Subscription expires on</span>
                <span className="mr-1">:</span>
                <span> {formatDate(company.subscription_expires_on) || "Not Specified"}</span>
              </div>
            )}

            {(company.last_seen || company.company_created_on) && (
              <div className="flex justify-start mb-2">
                <span className="font-bold w-48 shrink-0">Last visited time  </span>
                <span className="mr-1">:</span>
                <span className="mr-1"> {company.last_seen
                  ? formatDate(company.last_seen)
                  : company.company_created_on
                    ? formatDate(company.company_created_on)
                    : 'Not specified'}
                </span>
                <span className="text-bme_blue underline cursor-pointer" onClick={openTrackHistoryModal}>Track history</span>

              </div>
            )}

            {company && company.brochureKey && (
              <button
                className="custom-btn"
                onClick={() => {
                  handleBrochure(company.brochureKey);
                }}
              >
                View Brochure
              </button>
            )}

          </div>

          <div className={`transition-opacity  duration-300 ${modalLoading ? 'opacity-0 min-h-[550px]' : 'opacity-100'}`}>


            <CompanyProducts company_id={company.company_id} />

            <CompanyServices company_id={company.company_id} />

            <UserForums user_id={company.company_id} />

            <CompanyJobs company_id={company.company_id} />

            <UserResources user_id={company.company_id} />


            <div className="w-full flex items-center justify-center mx-auto mt-3">

              {/* {user.user_type === 'BME_ADMIN' && (
                <button
                  className="custom-btn bg-red-500 text-white hover:bg-red-600 mr-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleReject(company)
                  }}
                >
                  Reject
                </button>
              )} */}
              {company.admin_approval === "Approved" ? (
                <></>
              ) : (
                <button
                  className="custom-btn  mr-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleApprove(company)
                  }
                  }
                >
                  Approve
                </button>
              )}
              <button
                className="custom-btn mr-2"
                onClick={(e) => {
                  e.stopPropagation()
                  handleNavigateToEdit(company)
                }}
              >
                Edit
              </button>
              <button
                className="custom-btn"
                onClick={() => {
                  const confirmBack = window.confirm("Are you sure you want to go back?");
                  if (confirmBack) {
                    router.back();
                  }
                }}
              >
                Back
              </button>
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