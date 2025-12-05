// 'use client'
// import React, { useContext, useEffect, useLayoutEffect, useState } from "react";
// import { GrPowerReset } from "react-icons/gr";
// import { useRouter } from "next/navigation";
// import { CustomToastContainer } from "@/app/components/CustomToastContainer";
// import Loader from "@/app/components/Loader";
// import apiClient from "@/app/utils/apiClient";
// import CompanyProducts from "@/app/components/Profile/CompanyProducts";
// import UserForums from "@/app/components/Profile/UserForums";
// import CompanyJobs from "@/app/components/Profile/CompanyJobs";
// import UserResources from "@/app/components/Profile/UserResources";
// import CompanyServices from "@/app/components/Profile/CompanyServices";
// import { AuthContext } from "@/app/context/AuthContext";
// import { TiInfo } from "react-icons/ti";
// import { ImCross } from "react-icons/im";
// import { FaShareAlt } from "react-icons/fa";
// import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
// import { toast } from "react-toastify";
// import UserProfileImage from "@/app/components/UI/UserProfileImage";

// const CompanyDetails = ({ company_id }) => {
//   const router = useRouter();
//   const { user } = useContext(AuthContext);

//   useEffect(() => {
//     if (!user || (Array.isArray(user) && user?.length === 0)) {
//       router.push('/');
//     }
//   }, [user, router]);

//   if (!user || (Array.isArray(user) && user?.length === 0)) {
//     return null;
//   }

//   // All hooks called unconditionally at the top
//   const user_id = user?.user_id ? user?.user_id : user?.company_id;
//   const [imageUrls, setImageUrls] = useState({});
//   const [isModalOpen, setModalOpen] = useState(false);
//   const [modalImage, setModalImage] = useState('');
//   const [zoomLevel, setZoomLevel] = useState(1);
//   const [isDragging, setIsDragging] = useState(false);
//   const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
//   const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
//   const [loading, setLoading] = useState(false);
//   const [modalLoading, setModalLoading] = useState(true);
//   const [contactDetails, setContactDetails] = useState([]);
//   const [openDiv, setOpenDiv] = useState(false);

//   const [company, setCompany] = useState({});
//   useLayoutEffect(() => {
//     if (isModalOpen) {
//       // Save the current scroll position
//       const scrollY = window.scrollY;
//       document.body.style.position = 'fixed';
//       document.body.style.top = `-${scrollY}px`;
//       document.body.style.width = '100%';
//     } else {
//       // Restore the scroll position
//       const scrollY = document.body.style.top;
//       document.body.style.position = '';
//       document.body.style.top = '';
//       document.body.style.width = '';
//       window.scrollTo(0, parseInt(scrollY || '0') * -1);
//     }
//   }, [isModalOpen]);
//   const fetchCompanyDetails = async (company_id) => {
//     setLoading(true);
//     try {
//       const response = await apiClient.post("/getCompanyDetails", {
//         command: "getCompanyDetails",
//         company_id: company_id,
//       });
//       let company = []
//       if (response.data.status === "success") {
//         company = response.data.status_message || [];
//       }
//       setCompany(company);
//       fetchImageUrls(company)
//     } catch (error) {
//       console.error("Error fetching company details:", error);
//       setCompany([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchImageUrls = async (company) => {
//     const urlsObject = {};
//     const allFileKeys = [company?.fileKey].filter(Boolean);

//     if (!allFileKeys?.length) {
//       setLoading(false);
//       return;
//     }

//     await Promise.all(
//       allFileKeys.map(async (fileKey) => {
//         setLoading(true);
//         try {
//           const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
//             command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
//             key: fileKey,
//           });
//           const imgUrl = res.data;
//           if (imgUrl) {
//             urlsObject[fileKey] = imgUrl;
//           }
//         } catch (error) {
//           console.error("Error fetching image URL:", error);
//         } finally {
//           setLoading(false);
//         }
//       })
//     );
//     setImageUrls(urlsObject);
//   };

//   useEffect(() => {
//     if (company_id) {
//       fetchCompanyDetails(company_id);
//     }
//   }, [company_id]);

//   useEffect(() => {
//     setTimeout(() => {
//       setModalLoading(false)
//     }, 1000);
//   }, [])

//   const handleBrochure = async (brochureKey) => {
//     try {
//       const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
//         command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
//         key: brochureKey,
//       });

//       if (response.data) {
//         window.open(response.data, '_blank', 'noopener,noreferrer');
//       }
//     } catch (error) {
//       console.error("Error fetching brochure URL:", error);
//     }
//   };

//       const openModal = (imageUrl, fileKey) => {
//         if (!imageUrl || !fileKey) {
//             return
//         }
//     setModalImage(imageUrl);
//     setModalOpen(true);
//   };

//   const closeModal = () => {
//     setModalOpen(false);
//     setModalImage('');
//     setZoomLevel(1);
//     setImagePosition({ top: 0, left: 0 });
//     setIsDragging(false);
//   };

//   const resetbtn = () => {
//     setZoomLevel(1);
//     setImagePosition({ top: 0, left: 0 });
//     setIsDragging(false);
//   };

//   const handleZoom = (increment) => {
//     setZoomLevel(prevZoom => Math.min(Math.max(prevZoom + increment, 1), 3));
//   };

//   const handleMouseDown = (e) => {
//     setIsDragging(true);
//     setStartCoords({ x: e.clientX, y: e.clientY });
//   };

//   const handleMouseMove = (e) => {
//     if (isDragging) {
//       const deltaX = e.clientX - startCoords.x;
//       const deltaY = e.clientY - startCoords.y;
//       setImagePosition(prevPosition => ({
//         top: prevPosition.top + deltaY,
//         left: prevPosition.left + deltaX,
//       }));
//       setStartCoords({ x: e.clientX, y: e.clientY });
//     }
//   };

//   const handleMouseUp = () => {
//     setIsDragging(false);
//   };

//   const getContactDetails = async (company_id) => {
//     try {
//       const res = await apiClient.post("/getContactDetails", {
//         command: "getContactDetails",
//         target_user_id: company_id,
//         user_id: user_id
//       });

//       if (res.data.status === "success") {
//         setContactDetails(res.data.response || []);
//         setOpenDiv(true);
//       } else {
//         setContactDetails([]);
//         setOpenDiv(false);
//       }
//     } catch (error) {
//       console.error("Error fetching contact details:", error);
//     }
//   };

//   useEffect(() => {
//     getContactDetails(user.company_id)
//   }, [])

//   if (loading) {
//     return <Loader />;
//   }


//   if (!company) {
//     return (
//       <div className="flex flex-col items-center justify-center mt-10 gap-2 h-[80vh]">
//         <p className='m-0 '>No company profile available.</p>
//         <button
//           onClick={() => router.push('/user-dashboard/company')}
//           className='custom-btn'
//         >
//           All companies
//         </button>
//       </div>
//     );
//   }

//  const SharePost = ({ item }) => {
//     const postUrl = `${window.location.origin}/company/${item?.company_id}`;
    
//     return (
//       <div className="flex flex-wrap gap-2 items-center justify-end p-2 bg-bme_white ">
 
//         <FaShareAlt
//           onClick={() => {
//             navigator.clipboard.writeText(postUrl).then(() => {
//               toast.info("Link copied to clipboard!");
//             }).catch((error) => {
//               console.error("Failed to copy link: ", error);
//             });
//           }}
//           className="text-text_grey cursor-pointer hover:text-bme_blue transition-colors"
//           title="Copy link"
//         />
//            <LinkedinShareButton url={postUrl} title={item?.title}>
//           <LinkedinIcon size={22} round />
//         </LinkedinShareButton>
//         <FacebookShareButton url={postUrl} quote={item?.title}>
//           <FacebookIcon size={22} round />
//         </FacebookShareButton>
//         <WhatsappShareButton url={postUrl} title={item?.title}>
//           <WhatsappIcon size={22} round />
//         </WhatsappShareButton>
//         <TwitterShareButton url={postUrl} title={item?.title}>
//           <TwitterIcon size={22} round />
//         </TwitterShareButton>
     
//       </div>
//     );
//   };

 
//   return (
//     <div className="min-h-screen p-4 bg-bme_grey">
//       <div className="max-w-6xl w-full bg-bme_white rounded-lg shadow-md p-6 mx-auto my-4 relative">
//         {/* Share button positioned at top-right */}
//         <div className="absolute top-4 right-4 z-10">
//           <SharePost item={company} />
//         </div>
        
//         {/* Main content */}
//         <div className="pt-12"> {/* Added padding to prevent content overlap with share buttons */}
//           <div className="flex justify-center items-center" onClick={() => openModal(imageUrls[company?.fileKey], company.fileKey)}>
//             <UserProfileImage 
//               fileKey={company.fileKey} 
//               imageUrl={imageUrls[company.fileKey]} 
//               name={company.company_name} 
//               size={150} 
//               fontSize={70} 
//               className="rounded-none" 
//             />
//           </div>
          
//           <div className="flex flex-col justify-start mb-2 mt-4 text-center">
//             <span className="font-bold text-h1">{company.company_name || "N/A"}</span>
//             <span className="text-sm text-text_grey -mt-1">{company?.category}</span>
//           </div>

//           {/* Rest of your content remains the same */}
//           <div className="space-y-4 mb-6">
//             <div className="space-y-4">
//               <div className="flex justify-start mb-2">
//                 <span className="font-bold w-24 shrink-0">City</span>
//                 <span className="mr-1">:</span>
//                 <span> {company.company_located_city || "Not Specified"}</span>
//               </div>

//               <div className="flex justify-start mb-2">
//                 <span className="font-bold w-24 shrink-0">State</span>
//                 <span className="mr-1">:</span>
//                 <span> {company.company_located_state || "Not Specified"}</span>
//               </div>
//             </div>

//             {company.company_address && (
//               <div className="flex justify-start mb-2">
//                 <span className="font-bold w-24 shrink-0">Address</span>
//                 <span className="mr-1">:</span>
//                 <span> {company.company_address}</span>
//               </div>
//             )}

//             {company.Website && (
//               <div className="flex justify-start mb-2">
//                 <span className="font-bold w-20 shrink-0">Website</span>
//                 <span className="mr-1">:</span>
//                 <a
//                   href={company.Website.startsWith("http") ? company.Website : `https://${company.Website}`}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="text-blue-600 hover:underline"
//                 >
//                   {company.Website}
//                 </a>
//               </div>
//             )}

//             {company.company_description && (
//               <p className="text-justify" style={{ whiteSpace: "pre-wrap" }}>
//                 {company.company_description}
//               </p>
//             )}

//             {contactDetails && user_id != company.company_id && (
//               <button
//                 type="button"
//                 className={`custom-btn hover:bg-bme_blue hover:text-white mr-2`}
//                 onClick={() => getContactDetails(company.company_id)}
//               >
//                 Contact company
//               </button>
//             )}

//             {company?.brochureKey && (
//               <button
//                 className="custom-btn"
//                 onClick={() => handleBrochure(company.brochureKey)}
//               >
//                 View company catalogue
//               </button>
//             )}
//           </div>

//           <div className={`transition-opacity duration-300 ${modalLoading ? 'opacity-0 min-h-[550px]' : 'opacity-100'}`}>
//             <CompanyProducts company_id={company.company_id} />
//             <CompanyServices company_id={company.company_id} />
//             <UserForums user_id={company.company_id} />
//             <CompanyJobs company_id={company.company_id} />
//             <UserResources user_id={company.company_id} />

//             <div className="w-full flex items-center justify-center mx-auto mt-3">
//               <button
//                 className="custom-btn"
//                 onClick={() => router.back()}
//               >
//                 Back
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Modals and other components remain the same */}
//       {isModalOpen && (
//         <div
//           className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
//           onMouseMove={handleMouseMove}
//           onMouseUp={handleMouseUp}
//           onMouseLeave={handleMouseUp}
//         >
//           <div className="relative">
//             <img
//               src={modalImage}
//               alt="Enlarged view"
//               onDragStart={(e) => e.preventDefault()}
//               onContextMenu={(e) => e.preventDefault()}
//               style={{
//                 transform: `scale(${zoomLevel})`,
//                 transition: 'transform 0.3s',
//                 width: '90vw',
//                 height: '90vh',
//                 objectFit: 'contain',
//                 position: 'relative',
//                 top: imagePosition.top,
//                 left: imagePosition.left,
//               }}
//               className="cursor-pointer"
//               onMouseDown={handleMouseDown}
//             />
//             <button
//               className="absolute top-4 right-4 text-[35px] text-white text-2xl"
//               onClick={closeModal}
//             >
//               &times;
//             </button>
//             <div className="md:absolute md:bottom-4 hidden md:left-1/2 md:transform md:-translate-x-1/2 md:flex md:space-x-4">
//               <button
//                 onClick={() => handleZoom(0.2)}
//                 className="bg-bme_white  px-2 py-1 rounded shadow"
//               >
//                 Zoom In +
//               </button>
//               <button
//                 onClick={() => handleZoom(-0.2)}
//                 className="bg-bme_white  px-2 py-1 rounded shadow"
//               >
//                 Zoom Out -
//               </button>
//               <button
//                 onClick={resetbtn}
//                 className="bg-bme_white  px-2 py-1 rounded shadow"
//               >
//                 <GrPowerReset />
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {openDiv && user_id != contactDetails.target_user_id && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
//           <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">
//             <div className="absolute top-0 right-4 p-4 " onClick={() => {
//               setOpenDiv(false)
//             }}>
//               <ImCross />
//             </div>
//             <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center">
//               <TiInfo className="w-10 h-5 hidden md:flex" />
//               {contactDetails?.successMessage || ''}
//             </p>
//             {contactDetails.target_user_phone_number && (
//               <div className="p-3 border rounded-lg mt-3 ">
//                 <div className="">
//                   <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => {
//                     // navigateToCompanyDetails(contactDetails.company_id)
//                   }}>
//                     <span className="font-bold text-lg">{contactDetails.target_user_name?.slice(0, 25) || "N/A"} {contactDetails.company_name?.length > 25 && ".."}</span>
//                     <span className="text-sm text-text_grey -mt-1">{contactDetails?.target_user_category}</span>
//                   </div>
//                 </div>
//                 {contactDetails.target_user_phone_number && (
//                   <div className="flex justify-start items-center py-1">
//                     <p className="w-48 shrink-0">company contact number</p>
//                     <span className="mr-1">:</span>
//                     <a href={`tel:${contactDetails?.target_user_phone_number}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
//                       {contactDetails?.target_user_phone_number}
//                     </a>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//       <CustomToastContainer />
//     </div>
//   );
// };


// export default CompanyDetails;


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
import { FaShareAlt } from "react-icons/fa";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

const CompanyDetails = ({ company_id }) => {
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

  // All hooks called unconditionally at the top
  const user_id =  user?.user_id ? user?.user_id : user?.company_id;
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

if (!company) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center p-6">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 8v-4m0 4h4" />
        </svg>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No company profile found</h3>
        <p className="text-gray-500 mb-4">This company profile is not available or has been removed.</p>
      </div>
      <button
        onClick={() => router.push('/user-dashboard/company')}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
      >
        Browse All Companies
      </button>
    </div>
  );
}

const SharePost = ({ item }) => {
  const postUrl = `${window.location.origin}/company/${item?.company_id}`;
  
  return (
    <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
      <span className="text-sm font-medium text-gray-700 mr-2">Share:</span>
      
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            navigator.clipboard.writeText(postUrl).then(() => {
              toast.success("Link copied to clipboard!");
            }).catch((error) => {
              console.error("Failed to copy link: ", error);
              toast.error("Failed to copy link");
            });
          }}
          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
          title="Copy link"
        >
          <FaShareAlt className="w-4 h-4" />
        </button>
        
        <LinkedinShareButton url={postUrl} title={item?.title}>
          <div className="p-2 hover:bg-blue-50 rounded-full transition-colors">
            <LinkedinIcon size={20} round />
          </div>
        </LinkedinShareButton>
        
        <FacebookShareButton url={postUrl} quote={item?.title}>
          <div className="p-2 hover:bg-blue-50 rounded-full transition-colors">
            <FacebookIcon size={20} round />
          </div>
        </FacebookShareButton>
        
        <WhatsappShareButton url={postUrl} title={item?.title}>
          <div className="p-2 hover:bg-green-50 rounded-full transition-colors">
            <WhatsappIcon size={20} round />
          </div>
        </WhatsappShareButton>
        
        <TwitterShareButton url={postUrl} title={item?.title}>
          <div className="p-2 hover:bg-blue-50 rounded-full transition-colors">
            <TwitterIcon size={20} round />
          </div>
        </TwitterShareButton>
      </div>
    </div>
  );
};

return (
  <div className="min-h-screen bg-bme_grey py-8">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Main Card */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header Section with Share */}
        <div className="border-b border-gray-200 px-6 py-4 flex justify-between items-center bg-gradient-to-r from-blue-50 to-indigo-50">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
          
          <SharePost item={company} />
        </div>

        {/* Company Profile Section */}
        <div className="p-6">
          {/* Company Logo and Basic Info */}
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
                  size={120} 
                  fontSize={50} 
                  className="rounded-xl border-4 border-white shadow-lg" 
                />
              </div>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {company.company_name || "N/A"}
            </h1>
            <p className="text-lg text-blue-600 font-medium mb-4">
              {company?.category}
            </p>
            
            {/* Location Badges */}
            <div className="flex flex-wrap justify-center gap-3 mb-6">
              {company.company_located_city && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {company.company_located_city}
                </span>
              )}
              {company.company_located_state && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  {company.company_located_state}
                </span>
              )}
            </div>
          </div>

          {/* Company Details Grid - FIXED LAYOUT */}
          <div className="space-y-8 mb-8">
            {/* Contact Information Section */}
            <div className="grid md:grid-cols-1 gap-6">
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Contact Information
                </h3>
                
                <div className="space-y-4">
                  {company.company_address && (
                    <div className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      <div>
                        <p className="font-medium text-gray-700 mb-1">Address</p>
                        <p className="text-gray-600">{company.company_address}</p>
                      </div>
                    </div>
                  )}

                  {company.Website && (
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9m0 9a9 9 0 01-9-9m9 9c0 5-4 9-9 9s-9-4-9-9m9-9a9 9 0 00-9 9" />
                      </svg>
                      <div>
                        <p className="font-medium text-gray-700 mb-1">Website</p>
                        <a
                          href={company.Website.startsWith("http") ? company.Website : `https://${company.Website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                        >
                          {company.Website}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* About Company Section - SEPARATE ROW */}
            {company.company_description && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  About Company
                </h3>
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap bg-white p-4 rounded-lg border border-gray-200">
                    {company.company_description}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 mb-8 justify-center">
            {contactDetails && user_id != company.company_id && (
        <button
  type="button"
  className="flex items-center gap-2 px-6 py-3 
             bg-white text-[#075cab] 
             rounded-lg font-medium shadow-sm border border-[#075cab] 
             transition-colors 
             hover:bg-[#075cab] hover:text-white"
  onClick={() => getContactDetails(company.company_id)}
>
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
    />
  </svg>
  Contact Company
</button>

            )}

            {company?.brochureKey && (
          <button
  className="flex items-center gap-2 px-6 py-3 
             bg-white text-[#075cab] 
             rounded-lg font-medium shadow-sm border border-[#075cab] 
             transition-colors 
             hover:bg-[#075cab] hover:text-white"
  onClick={() => handleBrochure(company.brochureKey)}
>
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
  View Catalogue
</button>

            )}
          </div>

          {/* Company Content Sections */}
          <div className={`space-y-8 transition-opacity duration-300 ${modalLoading ? 'opacity-0' : 'opacity-100'}`}>
            <CompanyProducts company_id={company.company_id} />
            <CompanyServices company_id={company.company_id} />
            <UserForums user_id={company.company_id} />
            <CompanyJobs company_id={company.company_id} />
            <UserResources user_id={company.company_id} />
          </div>
        </div>
      </div>
    </div>

    {/* Enhanced Image Modal */}
    {isModalOpen && (
  <div
    className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
    onClick={closeModal}
  >
    <div 
      className="relative max-w-7xl max-h-full"
      onClick={(e) => e.stopPropagation()}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <img
        src={modalImage}
        alt="Enlarged view"
        onDragStart={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          transform: `scale(${zoomLevel})`,
          transition: 'transform 0.3s',
          maxWidth: '95vw',
          maxHeight: '95vh',
          objectFit: 'contain',
          position: 'relative',
          top: imagePosition.top,
          left: imagePosition.left,
        }}
        className={`rounded-lg ${zoomLevel > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
        onMouseDown={zoomLevel > 1 ? handleMouseDown : undefined}
        onMouseMove={(e) => {
          if (zoomLevel > 1 && isDragging) {
            handleMouseMove(e);
          }
        }}
      />
      
      {/* Modal Controls */}
      <button
        className="absolute top-4 right-4 w-10 h-10 bg-black bg-opacity-50 text-white rounded-full flex items-center justify-center hover:bg-opacity-70 transition-colors z-10"
        onClick={closeModal}
      >
        &times;
      </button>
      
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-3">
        <button
          onClick={() => handleZoom(0.2)}
          className="px-4 py-2 bg-white text-gray-800 rounded-lg shadow-lg hover:bg-gray-100 transition-colors font-medium"
        >
          Zoom In +
        </button>
        <button
          onClick={() => handleZoom(-0.2)}
          className="px-4 py-2 bg-white text-gray-800 rounded-lg shadow-lg hover:bg-gray-100 transition-colors font-medium"
        >
          Zoom Out -
        </button>
        <button
          onClick={resetbtn}
          className="px-4 py-2 bg-white text-gray-800 rounded-lg shadow-lg hover:bg-gray-100 transition-colors font-medium flex items-center gap-2"
        >
          <GrPowerReset className="w-4 h-4" />
          Reset
        </button>
      </div>
    </div>
  </div>
)}

    {/* Enhanced Contact Details Modal */}
    {openDiv && user_id != contactDetails.target_user_id && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 relative">
          <button
            onClick={() => setOpenDiv(false)}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ImCross className="w-4 h-4" />
          </button>
          
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Contact Information</h3>
            <p className="text-gray-600">{contactDetails?.successMessage || 'Contact details retrieved successfully'}</p>
          </div>

          {contactDetails.target_user_phone_number && (
            <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
              <div className="text-center mb-4">
                <h4 className="font-semibold text-gray-900 text-lg">
                  {contactDetails.target_user_name || "N/A"}
                </h4>
                <p className="text-gray-600 text-sm">{contactDetails?.target_user_category}</p>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span className="font-medium text-gray-700">Phone Number</span>
                </div>
                <a 
                  href={`tel:${contactDetails?.target_user_phone_number}`}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  {contactDetails?.target_user_phone_number}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    )}
    
    <CustomToastContainer />
  </div>
);
};


export default CompanyDetails;