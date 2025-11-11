'use client';

const compressVideo = async (file) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(file);
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      const maxWidth = 1280;
      const maxHeight = 720;
      const scale = Math.min(
        maxWidth / video.videoWidth,
        maxHeight / video.videoHeight,
        1
      );

      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(video.videoWidth * scale);
      canvas.height = Math.floor(video.videoHeight * scale);
      const ctx = canvas.getContext('2d');

      const canvasStream = canvas.captureStream(30);

      // 🔊 Extract audio track from video
      const audioContext = new AudioContext();
      const sourceNode = audioContext.createMediaElementSource(video);
      const destination = audioContext.createMediaStreamDestination();
      sourceNode.connect(destination);
      sourceNode.connect(audioContext.destination); // For preview if needed

      const audioTracks = destination.stream.getAudioTracks();
      const videoTracks = canvasStream.getVideoTracks();

      // 🧩 Combine video and audio tracks
      const combinedStream = new MediaStream([...videoTracks, ...audioTracks]);

      const options = {
        mimeType: 'video/webm; codecs=vp9,opus', // webm supports audio+video reliably
        videoBitsPerSecond: 1500000
      };

      const mediaRecorder = new MediaRecorder(combinedStream, options);
      const chunks = [];
      let frameCount = 0;
      const targetFrames = Math.min(Math.floor(video.duration * 30), 600);

      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const compressedFile = new File(
          [blob],
          file.name.replace(/\.[^/.]+$/, '.webm'),
          { type: 'video/webm' }
        );
        resolve(compressedFile);
        URL.revokeObjectURL(video.src);
      };

      mediaRecorder.start(100);

      const processFrame = () => {
        if (frameCount >= targetFrames) {
          mediaRecorder.stop();
          return;
        }
        video.currentTime = frameCount / 30;
        frameCount++;
      };

      video.onseeked = () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setTimeout(processFrame, 0);
      };

      processFrame();
    };

    video.onerror = (err) => {
      console.error('Video error:', err);
      reject(new Error('Video processing failed'));
      URL.revokeObjectURL(video.src);
    };
  });
};

export default compressVideo;


// 'use client'
// import React, { useEffect, useState, useContext, useRef } from "react";
// import { toast } from "react-toastify";
// import { useRouter } from "next/navigation";
// import { AuthContext } from "@/app/context/AuthContext";
// import { CustomToastContainer } from "@/app/components/CustomToastContainer";
// import apiClient from "@/app/utils/apiClient";
// import LoaderButton from "@/app/components/LoaderButton";
// import Loader from "@/app/components/Loader";
// import { TiInfo } from "react-icons/ti";
// import { ImCross } from "react-icons/im";
// import { FetchMoreContext } from "@/app/context/FetchMoreContext";
// import SearchComponent from "@/app/utils/searchComponent";
// import Highlighter from "@/app/utils/SearchQueryHighlighter";
// import UserProfileImage from "@/app/components/UI/UserProfileImage";

// const CompanyList = () => {
//     const router = useRouter();
//     const { user } = useContext(AuthContext);
//     const cardsContainerRef = useRef(null);

//     useEffect(() => {
//         if (!user || (Array.isArray(user) && user?.length === 0)) {
//             router.push('/');
//         }
//     }, [user, router]);

//     if (!user || (Array.isArray(user) && user?.length === 0)) {
//         return null;
//     }

//     const user_type = user?.user_type
//     const user_id = user?.company_id || user?.user_id;

//     const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
//     const [searchQuery, setSearchQuery] = useState("");
//     const [filteredCompanies, setFilteredCompanies] = useState([]);
//     const [companyImageUrls, setCompanyImageUrls] = useState({});
//     const [userId, setUserId] = useState("");


//     const [contactDetails, setContactDetails] = useState([]);
//     const [openDiv, setOpenDiv] = useState(false);
//     const [loading, setLoading] = useState(false);
//     const [allCompanies, setAllCompanies] = useState([]);
//     const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
//     const [isFetchingMore, setIsFetchingMore] = useState(false);

//     useEffect(() => {
//         if (user) {
//             setUserId(user.company_id || user.user_id);
//         }
//         setFilteredCompanies([]);
//     }, [user]);

// // Modify fetchMoreCompanies
// const fetchMoreCompanies = async (reset = false) => {
//   if (lastEvaluatedKey && !reset) {
//     setIsFetchingMore(true);
//   } else {
//     setLoading(true);
//   }

//   try {
//     let params = {
//       command: "listAllCompanies",
//       limit: 20,
//       lastEvaluatedKey: reset ? null : lastEvaluatedKey,
//     };
//     if (user_type === "BME_ADMIN") {
//       params.access = "BME_ADMIN";
//     }

//     const response = await apiClient.post("/listAllCompanies", params);

//     if (response.data.status === "success") {
//       const { response: companies } = response.data;

//      if (reset) {
//   setAllCompanies(companies);
//   setFilteredCompanies(companies);
// } else {
//   setAllCompanies((prev) => {
//     const merged = [...prev, ...companies];
//     return merged.filter(
//       (c, index, self) =>
//         index === self.findIndex((obj) => obj.company_id === c.company_id)
//     );
//   });

//   setFilteredCompanies((prev) => {
//     const merged = [...prev, ...companies];
//     return merged.filter(
//       (c, index, self) =>
//         index === self.findIndex((obj) => obj.company_id === c.company_id)
//     );
//   });
// }


//       await getImageUrls(companies);
//       setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
//       setIsFetchingMoreContext(!!response.data.lastEvaluatedKey);
//     }
//   } catch (error) {
//     toast.error(error);
//   } finally {
//     setIsFetchingMore(false);
//     setLoading(false);
//   }
// };


//     useEffect(() => {
//         let timeout;
//         const handleScroll = () => {
//             if (timeout) clearTimeout(timeout);
//             timeout = setTimeout(() => {
//                 if (
//                     !isFetchingMore &&
//                     lastEvaluatedKey &&
//                     !searchQuery.trim() &&
//                     window.innerHeight + document.documentElement.scrollTop + 500 >=
//                     document.documentElement.offsetHeight
//                 ) {
//                     fetchMoreCompanies();
//                 }
//             }, 100);
//         };

//         window.addEventListener('scroll', handleScroll);
//         return () => window.removeEventListener('scroll', handleScroll);
//     }, [isFetchingMore, lastEvaluatedKey]);

//     const navigateToCompanyDetails = (company_id) => {
//         if (user_type) {
//             if (user_type === 'company') {
//                 router.push(`/company-dashboard/company/${company_id}`);
//                 return;
//             } else if (user_type === 'users') {
//                 router.push(`/user-dashboard/company/${company_id}`);
//                 return;
//             } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
//                 router.push(`/admin-dashboard/company/${company_id}`);
//                 return;
//             }
//         }
//         console.error("User type not recognized, redirecting to default company page.");
//         return null;
//     };

//     const handleEditProfile = (companyId) => {
//         if (companyId === userId) {
//             router.push(`/company-dashboard/profile`);
//         } else {
//             toast.error("You can only edit your own company profile.");
//         }
        
//     };

//     const getContactDetails = async (company_id) => {
//         try {
//             const res = await apiClient.post("/getContactDetails", {
//                 command: "getContactDetails",
//                 target_user_id: company_id,
//                 user_id: user_id
//             });

//             if (res.data.status === "success") {
//                 setContactDetails(res.data.response || []);
//                 setOpenDiv(true);
//             } else {
//                 setContactDetails([]);
//                 setOpenDiv(false);
//             }
//         } catch (error) {
//             console.error("Error fetching contact details:", error);
//         }
//     };

//     // search companies and get image URLs

//     const getImageUrls = async (companies) => {
//         let urlsObject = {};
//         await Promise.all(companies.map(async (company) => {
//             if (company?.fileKey) {
//                 try {
//                     const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
//                         command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
//                         key: company?.fileKey,
//                     });
//                     const img_url = await res.data;

//                     if (img_url) {
//                         urlsObject[company.company_id] = img_url;
//                         companyImageUrls[company.company_id] = img_url;
//                     }
//                 } catch (error) {
//                     console.error('Error fetching image URL:', error);
//                 }
//             }
//         }));
//     }

//     const handleSearchResults = async (results) => {
//         setFilteredCompanies([])
//         setLastEvaluatedKey(null);
//         setFilteredCompanies([])
//         await getImageUrls(results);
//         setFilteredCompanies(results);
//     };

// useEffect(() => {
//   window.scrollTo({ top: 0, behavior: "smooth" });

//   if (searchQuery.trim().length === 0) {
//     // ✅ reset state before fetching
//     setFilteredCompanies([]);
//     setAllCompanies([]);
//     setLastEvaluatedKey(null);
//     fetchMoreCompanies(true);
//   }
// }, [searchQuery]);


   
//     return (
//         <div className="max-w-bme w-full min-h-screen mx-auto px-4 py-6 bg-bme_grey mb-20 pb-32">
//             <div className="flex justify-start mb-0">
//                 <div className="max-w-xs w-full relative">
//                     <SearchComponent
//                         searchKeys={['company_name', 'category']}
//                         onQueryChange={(setQuery) => setSearchQuery(setQuery)}
//                         onSearchResults={handleSearchResults}
//                         searchQuery={searchQuery}
//                         endpoint='/searchCompanies'
//                         command='searchCompanies'
//                         placeholder='Search companies ..'
//                         showCount={true}
//                     />
//                 </div>
//             </div>

//             {loading && (<Loader />)}

//             {filteredCompanies?.length > 0 ? (
//                 <>
//                     {searchQuery && (
//                         <p className=" mb-4 text-text_grey">
//                             {filteredCompanies?.length} companies found
//                         </p>
//                     )}
//                     <div
//                         className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
//                         ref={cardsContainerRef}
//                     >
//                         {filteredCompanies.map((company, index) => (
//                             <div
//                                 key={`${company.company_id}-${index}`}
//                                 className="p-4 bg-bme_white bme-card-border rounded-lg shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
//                             >

//                                 {/* <img
//                   src={companyImageUrls[company.company_id] || setDefaultImage(company?.fileKey)}
//                   alt={company.company_name}
//                   onContextMenu={(e) => e.preventDefault()}
//                   className="w-full h-48 object-contain mb-4"
//                   onError={(e) => e.target.src = '/assets/images/company-defaultImage.jpg'}
//                 /> */}

//                                 <div className="flex justify-center items-center">
//                                     <UserProfileImage list={true} fileKey={company.fileKey} imageUrl={companyImageUrls[company.company_id]} name={company.company_name} size={150} fontSize={70} className="rounded-none" />
//                                 </div>
//                                 <div
//                                     className="flex flex-col"
//                                     onClick={() => navigateToCompanyDetails(company.company_id)}
//                                 >
//                                     <div className="flex flex-col justify-start mb-2">
//                                         <span className="font-bold text-h1">
//                                             <Highlighter text={company.company_name} query={searchQuery} maxLength={25} />
//                                         </span>
//                                         <span className="text-sm text-text_grey -mt-1">
//                                             <Highlighter text={company.category} query={searchQuery} />
//                                         </span>
//                                     </div>
//                                     <div className="space-y-2">
//                                         <div className="flex justify-start ">
//                                             <span className="font-bold w-20 shrink-0">Website</span>
//                                             <span className="mr-1">:</span>
//                                             <span> {company.Website?.slice(0, 22) || "N/A"} {company.Website?.length > 22 && ".."} </span>
//                                         </div>
//                                         {user_type === 'BME_ADMIN' && (
//                                             <div className="flex justify-start ">
//                                                 <span className="font-bold w-20 shrink-0">Contact</span>
//                                                 <span className="mr-1">:</span>
//                                                 <span> {company?.company_contact_number} </span>
//                                             </div>
//                                         )}
//                                         {user_type === 'BME_ADMIN' && (
//                                             <div className="flex justify-start ">
//                                                 <span className="font-bold w-20 shrink-0">Email</span>
//                                                 <span className="mr-1">:</span>
//                                                 <span> {company.company_email_id?.slice(0, 22) || "N/A"} {company.company_email_id?.length > 22 && ".."} </span>
//                                             </div>
//                                         )}
//                                         <div className="flex justify-start ">
//                                             <span className="font-bold w-20 shrink-0">City</span>
//                                             <span className="mr-1">:</span>
//                                             <span> <Highlighter text={company.company_located_city} query={searchQuery} maxLength={22} /></span>
//                                         </div>
//                                         <div className="flex justify-start mb-2">
//                                             <span className="font-bold w-20 shrink-0">State</span>
//                                             <span className="mr-1">:</span>
//                                             <span> <Highlighter text={company.company_located_state} query={searchQuery} maxLength={22} /> </span>
//                                         </div>
//                                     </div>
//                                     <p className="text-text_grey mb-2">
//                                         {company?.company_description?.slice(0, 25) || "Description not available .. "} {company.company_description?.length > 25 && ".."}
//                                     </p>
//                                     <div className="">
//                                         <button className="custom-btn mt-4 mr-2" onClick={() => navigateToCompanyDetails(company.company_id)}>
//                                             View more
//                                         </button>

                                        // {company.company_id === userId && (
                                        //     <button
                                        //         className="custom-btn mt-2"
                                        //         type="button"
                                        //         onClick={(e) => {
                                        //             e.stopPropagation();
                                        //             handleEditProfile(company.company_id);
                                        //         }}
                                        //     >
                                        //         Edit
                                        //     </button>
                                        // )}

                                        // {(user_type !== 'BME_ADMIN' && user_type !== 'BME_EDITOR' && company.company_id != userId) && (
                                        //     <button
                                        //         className="custom-btn mt-4 mr-2"
                                        //         type="button"
                                        //         onClick={(e) => {
                                        //             e.stopPropagation();
                                        //             getContactDetails(company.company_id);
                                        //         }}
                                        //     >
                                        //         Contact
                                        //     </button>
                                        // )}
//                                     </div>

//                                 </div>
//                             </div>
//                         ))}
//                     </div>
//                     {lastEvaluatedKey && isFetchingMore && (
//                         <div className="text-center mt-6">
//                             <LoaderButton />
//                             <p className="text-text_grey">Loading more companies...</p>
//                         </div>
//                     )}
//                 </>
//             ) : (
//                 !loading && (
//                     <p className="text-text_grey">No companies found</p>
//                 )
//             )}

            // {openDiv && user_id !== contactDetails.target_user_id && (
            //     <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            //         <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">
            //             <div className="absolute top-0 right-4 p-4 " onClick={() => { setOpenDiv(false) }}>
            //                 <ImCross />
            //             </div>
            //             <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center"><TiInfo className="w-10 h-5 hidden md:flex" />{contactDetails?.successMessage || ''}</p>
            //             {contactDetails.target_user_phone_number && (
            //                 <div className="p-3  border rounded-lg mt-3 ">
            //                     <div className="">
            //                         <div className="flex flex-col justify-start mb-2 cursor-pointer">
            //                             <span className="font-bold text-lg">{contactDetails.target_user_name?.slice(0, 25) || "N/A"} {contactDetails.company_name?.length > 25 && ".."}</span>
            //                             <span className="text-sm text-text_grey -mt-1">{contactDetails?.target_user_category}</span>
            //                         </div>
            //                     </div>
            //                     <div className="flex justify-start items-center border-b py-1">
            //                         <p className="w-48 shrink-0">company contact number</p>
            //                         <span className="mr-1">:</span>
            //                         <a href={`tel:${contactDetails?.target_user_phone_number}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
            //                             {contactDetails?.target_user_phone_number}
            //                         </a>
            //                     </div>
            //                 </div>
            //             )}
            //         </div>
            //     </div>
            // )}
//             <CustomToastContainer />
//         </div>
//     );
// };

// export default CompanyList;


