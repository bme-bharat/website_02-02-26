'use client'
import React, { useContext, useEffect, useLayoutEffect, useState } from "react";
import { GrPowerReset } from "react-icons/gr";
import { useRouter } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import CompanyProducts from "@/app/components/Profile/CompanyProducts";
import UserForums from "@/app/components/Profile/UserForums";
import CompanyJobs from "@/app/components/Profile/CompanyJobs";
import UserResources from "@/app/components/Profile/UserResources";
import CompanyServices from "@/app/components/Profile/CompanyServices";
import { AuthContext } from "@/app/context/AuthContext";
import { TiInfo } from "react-icons/ti";
import { ImCross } from "react-icons/im";
import NavbarHome from "@/app/components/Navbars/NavbarHome";
import FooterAdmin from "@/app/components/Footers/FooterHome";
import { FaShareAlt } from "react-icons/fa";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

const CompanyDetails = ({ company_id }) => {
  const router = useRouter();
  const { user } = useContext(AuthContext);

  // All hooks called unconditionally at the top
  const user_id = user?.user_id ? user?.user_id : user?.company_id;
  const [imageUrls, setImageUrls] = useState({});
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
  const [loading, setLoading] = useState(false);
  const [modalLoading, setModalLoading] = useState(true);
  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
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
  const [company, setCompany] = useState({});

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

  const handleBrochure = async (brochureKey) => {
    try {
      const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
        key: brochureKey,
      });

      if (response.data) {
        window.open(response.data, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      console.error("Error fetching brochure URL:", error);
    }
  };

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
    setIsDragging(false);
  };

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

  const getContactDetails = async (company_id) => {
    try {
      const res = await apiClient.post("/getContactDetails", {
        command: "getContactDetails",
        target_user_id: company_id,
        user_id: user_id
      });

      if (res.data.status === "success") {
        setContactDetails(res.data.response || []);
        setOpenDiv(true);
      } else {
        setContactDetails([]);
        setOpenDiv(false);
      }
    } catch (error) {
      console.error("Error fetching contact details:", error);
    }
  };

  useEffect(() => {
    getContactDetails(user.company_id)
  }, [])

  if (loading) {
    return <Loader />;
  }

  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    return "/assets/images/company-defaultImage.jpg";
  };

  if (!company || company.length === 0) {
    return (
      <><NavbarHome /><div className="flex flex-col items-center justify-center mt-10 gap-2 h-[80vh]">
        <p className='m-0 '>No company profile available.</p>
        <button
          onClick={() => router.push('/')}
          className='custom-btn'
        >
          All companies
        </button>
      </div><FooterAdmin /></>
    );
  }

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

  return (
    <>
      <NavbarHome />
      <div className="min-h-screen my-10 p-2 flex items-center justify-center bg-bme_grey">
        <div className="max-w-6xl relative w-full bg-bme_white rounded-lg shadow-md p-8">
          <div className="absolute right-5">
            <SharePost item={company} />
          </div>
          {/* <img
            src={imageUrls[company?.fileKey] || setDefaultImage(company?.fileKey)}
            onClick={() => openModal(imageUrls[company?.fileKey] || `/assets/images/company-defaultImage.jpg`)}
            onContextMenu={(e) => e.preventDefault()}
            alt={company.company_name}
            className="w-full h-64 object-contain rounded-lg mb-6"
          /> */}
          <div className="flex justify-center items-center" onClick={() => openModal(imageUrls[company?.fileKey], company.fileKey)}>
            <UserProfileImage fileKey={company.fileKey} imageUrl={imageUrls[company.fileKey]} name={company.company_name} size={150} fontSize={70} className="rounded-none" />
          </div>


          <div className="flex flex-col justify-start mb-2">
            <span className="font-bold text-h1">{company.company_name || "N/A"}</span>
            <span className="text-sm text-text_grey -mt-1">{company?.category}</span>
          </div>

          <div className="space-y-4 mb-6">
            <div className="space-y-4">
              <div className="flex justify-start mb-2">
                <span className="font-bold w-24 shrink-0">City</span>
                <span className="mr-1">:</span>
                <span> {company.company_located_city || "Not Specified"}</span>
              </div>

              <div className="flex justify-start mb-2">
                <span className="font-bold w-24 shrink-0">State</span>
                <span className="mr-1">:</span>
                <span> {company.company_located_state || "Not Specified"}</span>
              </div>
            </div>

            {company.company_address && (
              <div className="flex justify-start mb-2">
                <span className="font-bold w-24 shrink-0">Address</span>
                <span className="mr-1">:</span>
                <span> {company.company_address}</span>
              </div>
            )}

            {company.Website && (
              <div className="flex justify-start mb-2">
                <span className="font-bold w-24 shrink-0">Website</span>
                <span className="mr-1">:</span>
                   <a
      href={company.Website.startsWith("http") ? company.Website : `https://${company.Website}`}
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-600 hover:underline"
    >
      {company.Website}
    </a>
              </div>
            )}

            {company.company_description && (
              <p className="text-justify" style={{ whiteSpace: "pre-wrap" }}>
                {company.company_description}
              </p>
            )}

            {contactDetails && user_id != company.company_id && (
              <button
                type="button"
                className={`custom-btn hover:bg-bme_blue hover:text-white mr-2`}
                onClick={() => getContactDetails(company.company_id)}
              >
                Contact company
              </button>
            )}


            {company?.brochureKey && (
              <button
                className="custom-btn"
                onClick={() => handleBrochure(company.brochureKey)}
              >
                View company catalogue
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

              <button
                className="custom-btn"
                onClick={() => router.back()}
              >
                Back
              </button>
            </div>

          </div>


        </div>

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
                className="absolute top-4 right-4 text-[35px] text-white text-2xl"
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
                  onClick={resetbtn}
                  className="bg-bme_white  px-2 py-1 rounded shadow"
                >
                  <GrPowerReset />
                </button>
              </div>
            </div>
          </div>
        )}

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

                <div className="p-3 border rounded-lg mt-3 ">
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
      <FooterAdmin />
    </>
  );
};

export default CompanyDetails;